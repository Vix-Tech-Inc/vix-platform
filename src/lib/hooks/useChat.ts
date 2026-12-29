import { useCallback, useRef } from 'react';
import { useChatStore, type ThreadId } from '@/lib/stores/chatStore';
import { useLocationStore } from '@/lib/stores/locationStore';
import { buildApiMessages } from '@/lib/utils/chat-history';
import { shouldHandOffToNex } from '@/lib/api/agent-routing';
import { postChatEvent } from '@/lib/hooks/useChatSync';
import { CONTACT } from '@/lib/config/contact';

const SESSION_MARKER = '__SESSION__:';
const IDLE_TIMEOUT_MS = 30_000; // abort if the server goes silent this long
const HANDOFF_PAUSE_MS = 700; // lets Amica's last words land before Nex's chat opens

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

class ChatRequestError extends Error {
  constructor(public status: number) {
    super(`Chat request failed with status ${status}`);
  }
}

function friendlyError(err: unknown, timedOut: boolean): string {
  if (timedOut) return 'This is taking longer than usual. Please try again in a moment.';
  if (err instanceof ChatRequestError) {
    if (err.status === 429) return "You're sending messages a little fast. Give me a few seconds and try again.";
    if (err.status === 400) return "I couldn't process that message. Try shortening it or rephrasing.";
    if (err.status === 503) return `The assistant is unavailable right now. Please try again in a few minutes, or email ${CONTACT.email}.`;
    if (err.status >= 500) return `Something went wrong on our side. Please try again, or email ${CONTACT.email}.`;
  }
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return 'You appear to be offline. Check your connection and try again.';
  }
  return `I'm sorry, I ran into an issue. Please try again or contact us at ${CONTACT.email}.`;
}

export function useChat() {
  const threads = useChatStore((s) => s.threads);
  const activeThread = useChatStore((s) => s.activeThread);
  const loadingThread = useChatStore((s) => s.loadingThread);
  const isOpen = useChatStore((s) => s.isOpen);
  const error = useChatStore((s) => s.error);

  const { country, language, currency } = useLocationStore();

  const sendingRef = useRef(false); // blocks double-sends even within the same render
  const abortRef = useRef<AbortController | null>(null);
  const forceNewRef = useRef<Record<ThreadId, boolean>>({ amica: false, nex: false });

  const trackEvent = useCallback(
    (eventName: string, properties?: Record<string, unknown>) => {
      fetch('/api/analytics/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventType: 'engagement',
          eventName,
          properties,
          country: country.name,
          countryCode: country.code,
          language: language.code,
        }),
      }).catch(() => {});
    },
    [country, language]
  );

  const handleOpen = useCallback(
    (open: boolean) => {
      useChatStore.getState().setOpen(open);
      if (open) trackEvent('chat_opened', { source: 'chat_widget' });
    },
    [trackEvent]
  );

  const openThread = useCallback((thread: ThreadId) => {
    useChatStore.getState().setActiveThread(thread);
  }, []);

  // Stops an in-flight reply (used by "New conversation" and "Delete history")
  const cancel = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    sendingRef.current = false;
    useChatStore.getState().setLoadingThread(null);
  }, []);

  const sendMessage = useCallback(
    async (rawContent: string) => {
      const content = rawContent.trim();
      if (!content || sendingRef.current) return;
      sendingRef.current = true;

      const getStore = useChatStore.getState;
      const startThread = getStore().activeThread;
      const goingToNex = startThread === 'amica' && shouldHandOffToNex(content);

      const controller = new AbortController();
      abortRef.current = controller;
      let timedOut = false;
      let idleTimer: ReturnType<typeof setTimeout> | undefined;
      const armTimer = () => {
        clearTimeout(idleTimer);
        idleTimer = setTimeout(() => {
          timedOut = true;
          controller.abort();
        }, IDLE_TIMEOUT_MS);
      };

      const location = { country: country.name, currency, language: language.code };

      // One visitor message -> one user bubble -> one streamed reply, inside one chat
      const turn = async (target: ThreadId, extra: Record<string, unknown>): Promise<boolean> => {
        // Built BEFORE the new bubble is added, so the message isn't included twice
        const apiMessages = buildApiMessages(getStore().threads[target].messages, content);

        const userMessageId = getStore().addMessage(
          { role: 'user', content, status: 'sending' }, // gray ✓
          target
        );
        getStore().setLoadingThread(target);
        getStore().setError(null);

        let assistantMessageId: string | null = null;

        try {
          armTimer();
          const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: controller.signal,
            body: JSON.stringify({
              messages: apiMessages,
              agent: target,
              sessionId: getStore().threads[target].conversationId ?? undefined,
              newConversation: forceNewRef.current[target] || undefined,
              location,
              ...extra,
            }),
          });

          if (!response.ok || !response.body) throw new ChatRequestError(response.status);
          forceNewRef.current[target] = false;

          getStore().updateMessage(userMessageId, { status: 'delivered' }); // gray ✓✓
          assistantMessageId = getStore().addMessage(
            { role: 'assistant', content: '', isTyping: true },
            target
          );

          const reader = response.body.getReader();
          const decoder = new TextDecoder();
          let buffer = '';
          let markerResolved = false;
          let markedRead = false;

          while (true) {
            armTimer();
            const { done, value } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });

            if (!markerResolved) {
              // Still could be the start of the marker: wait for more bytes
              if (buffer.length < SESSION_MARKER.length && SESSION_MARKER.startsWith(buffer)) continue;
              if (buffer.startsWith(SESSION_MARKER)) {
                const newline = buffer.indexOf('\n');
                if (newline === -1) continue; // marker line not complete yet
                const id = buffer.slice(SESSION_MARKER.length, newline).trim();
                if (id) getStore().setConversationId(target, id);
                buffer = buffer.slice(newline + 1);
              }
              markerResolved = true;
            }

            if (buffer) {
              if (!markedRead) {
                getStore().updateMessage(userMessageId, { status: 'read' }); // blue ✓✓
                markedRead = true;
              }
              getStore().appendToMessage(assistantMessageId, buffer);
              buffer = '';
            }
          }
          clearTimeout(idleTimer);

          const finished = getStore().threads[target].messages.find((m) => m.id === assistantMessageId);
          if (finished && !finished.content) {
            getStore().updateMessage(assistantMessageId, {
              content: "I didn't get a reply that time. Please try again.",
              isTyping: false,
              isError: true,
            });
          }

          trackEvent('chat_message_sent', { agent: target, messageCount: apiMessages.length, hasResponse: true });
          return true;
        } catch (err) {
          clearTimeout(idleTimer);
          const aborted = err instanceof DOMException && err.name === 'AbortError';
          if (aborted && !timedOut) return false; // the visitor cancelled on purpose: nothing to report

          const message = friendlyError(err, timedOut);
          getStore().setError(message);
          getStore().updateMessage(userMessageId, { status: 'error' });

          const current = assistantMessageId
            ? getStore().threads[target].messages.find((m) => m.id === assistantMessageId)
            : undefined;

          if (current?.content) {
            getStore().updateMessage(current.id, { isTyping: false }); // keep the partial reply
          } else if (current) {
            getStore().updateMessage(current.id, { content: message, isTyping: false, isError: true });
          } else {
            getStore().addMessage({ role: 'assistant', content: message, isError: true }, target);
          }

          trackEvent('chat_error', { agent: target, error: message });
          return false;
        }
      };

      try {
        if (goingToNex) {
          const nexAlreadyHasChat = getStore().threads.nex.messages.length > 0;

          // 1) Amica answers in her own chat, saying she is bringing Nex in
          const amicaDone = await turn('amica', {
            handoffTo: 'nex',
            handoffReturning: nexAlreadyHasChat,
          });
          if (!amicaDone) return;

          getStore().setLoadingThread(null); // lets the voice finish her last sentence
          await sleep(HANDOFF_PAUSE_MS);
          if (controller.signal.aborted) return;

          // 2) Nex's chat opens, with the visitor's message forwarded as its first bubble
          getStore().setActiveThread('nex');
          trackEvent('agent_handoff', { from: 'amica', to: 'nex', returning: nexAlreadyHasChat });
          await sleep(60);
          if (controller.signal.aborted) return;

          await turn('nex', { handoffIntro: !nexAlreadyHasChat });
        } else {
          await turn(startThread, {});
        }

        // Give the server a moment to save the reply, then tell other tabs
        setTimeout(() => postChatEvent('sync'), 1000);
      } finally {
        clearTimeout(idleTimer);
        if (abortRef.current === controller) {
          abortRef.current = null;
          sendingRef.current = false;
          getStore().setLoadingThread(null);
        }
      }
    },
    [country, language, currency, trackEvent]
  );

  // "New conversation" restarts only the chat that is open
  const startNewConversation = useCallback(async () => {
    cancel();
    const target = useChatStore.getState().activeThread;
    useChatStore.getState().resetThread(target); // the UI resets instantly
    postChatEvent('reset', target);
    try {
      const res = await fetch('/api/chat/history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agent: target,
          language: language.code,
          country: country.name,
          currency,
        }),
      });
      if (!res.ok) throw new Error('failed');
      const data = await res.json();
      if (data.sessionId) useChatStore.getState().setConversationId(target, data.sessionId);
      forceNewRef.current[target] = false;
    } catch {
      forceNewRef.current[target] = true; // the next message asks the server to start fresh
    }
  }, [cancel, language, country, currency]);

  // Erases the history of BOTH chats
  const deleteMyHistory = useCallback(async (): Promise<boolean> => {
    cancel();
    try {
      const res = await fetch('/api/chat/history', { method: 'DELETE' });
      if (!res.ok) return false;
      useChatStore.getState().resetAll();
      forceNewRef.current = { amica: false, nex: false };
      postChatEvent('reset');
      return true;
    } catch {
      return false;
    }
  }, [cancel]);

  return {
    threads,
    activeThread,
    loadingThread,
    messages: threads[activeThread].messages,
    isLoading: loadingThread !== null, // something is being sent (blocks the send button)
    isThreadLoading: loadingThread === activeThread, // the open chat is waiting for a reply
    isOpen,
    error,
    sendMessage,
    cancel,
    openThread,
    setOpen: handleOpen,
    startNewConversation,
    deleteMyHistory,
  };
}