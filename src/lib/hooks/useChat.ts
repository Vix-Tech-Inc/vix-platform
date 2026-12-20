import { useCallback, useRef } from 'react';
import { useChatStore } from '@/lib/stores/chatStore';
import { useLocationStore } from '@/lib/stores/locationStore';
import { buildApiMessages } from '@/lib/utils/chat-history';
// import { postChatEvent } from '@/lib/hooks/useChatSync';
import { postChatEvent } from '@/lib/hooks/useChatSync';

const SESSION_MARKER = '__SESSION__:';
const IDLE_TIMEOUT_MS = 30_000; // abort if the server goes silent this long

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
    if (err.status >= 500) return 'Something went wrong on our side. Please try again, or email hello@vixtech.co.ke.';
  }
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return 'You appear to be offline. Check your connection and try again.';
  }
  return "I'm sorry, I ran into an issue. Please try again or contact us at hello@vixtech.co.ke.";
}

export function useChat() {
  const {
    messages,
    isLoading,
    isOpen,
    error,
    addMessage,
    updateMessage,
    appendToMessage,
    setLoading,
    setOpen,
    setError,
    resetConversation,
    setConversationId,
  } = useChatStore();

  const { country, language, currency } = useLocationStore();

  const sendingRef = useRef(false); // blocks double-sends even within the same render
  const abortRef = useRef<AbortController | null>(null);
  const forceNewRef = useRef(false); // set if "New conversation" couldn't reach the server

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
      setOpen(open);
      if (open) trackEvent('chat_opened', { source: 'chat_widget' });
    },
    [setOpen, trackEvent]
  );

  // Stops an in-flight reply (used by "New conversation" and "Delete history")
  const cancel = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    sendingRef.current = false;
    setLoading(false);
  }, [setLoading]);

  const sendMessage = useCallback(
    async (rawContent: string) => {
      const content = rawContent.trim();
      if (!content || sendingRef.current) return;
      sendingRef.current = true;

      // Build the model's context from the store as it is right now, BEFORE adding the new message
      const apiMessages = buildApiMessages(useChatStore.getState().messages, content);

      const userMessageId = addMessage({ role: 'user', content, status: 'sending' }); // gray ✓
      setLoading(true);
      setError(null);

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

      let assistantMessageId: string | null = null;

      try {
        armTimer();
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            messages: apiMessages,
            sessionId: useChatStore.getState().conversationId ?? undefined,
            newConversation: forceNewRef.current || undefined,
            location: { country: country.name, currency, language: language.code },
          }),
        });

        if (!response.ok || !response.body) throw new ChatRequestError(response.status);
        forceNewRef.current = false;

        updateMessage(userMessageId, { status: 'delivered' }); // gray ✓✓
        assistantMessageId = addMessage({ role: 'assistant', content: '', isTyping: true });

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
              if (id) setConversationId(id);
              buffer = buffer.slice(newline + 1);
            }
            markerResolved = true;
          }

          if (buffer) {
            if (!markedRead) {
              updateMessage(userMessageId, { status: 'read' }); // blue ✓✓
              markedRead = true;
            }
            appendToMessage(assistantMessageId, buffer);
            buffer = '';
          }
        }

        const finished = useChatStore.getState().messages.find((m) => m.id === assistantMessageId);
        if (finished && !finished.content) {
          updateMessage(assistantMessageId, {
            content: "I didn't get a reply that time. Please try again.",
            isTyping: false,
            isError: true,
          });
        }

        trackEvent('chat_message_sent', { messageCount: apiMessages.length, hasResponse: true });
        // Give the server a moment to save the reply, then tell other tabs
        setTimeout(() => postChatEvent('sync'), 1000);
      } catch (err) {
        const aborted = err instanceof DOMException && err.name === 'AbortError';
        if (aborted && !timedOut) return; // the visitor cancelled on purpose: nothing to report

        const message = friendlyError(err, timedOut);
        setError(message);
        updateMessage(userMessageId, { status: 'error' });

        const current = assistantMessageId
          ? useChatStore.getState().messages.find((m) => m.id === assistantMessageId)
          : undefined;

        if (current?.content) {
          updateMessage(current.id, { isTyping: false }); // keep the partial reply
        } else if (current) {
          updateMessage(current.id, { content: message, isTyping: false, isError: true });
        } else {
          addMessage({ role: 'assistant', content: message, isError: true });
        }

        trackEvent('chat_error', { error: message });
      } finally {
        clearTimeout(idleTimer);
        if (abortRef.current === controller) {
          abortRef.current = null;
          sendingRef.current = false;
          setLoading(false);
        }
      }
    },
    [
      country,
      language,
      currency,
      addMessage,
      updateMessage,
      appendToMessage,
      setLoading,
      setError,
      setConversationId,
      trackEvent,
    ]
  );

  const startNewConversation = useCallback(async () => {
    cancel();
    resetConversation(); // the UI resets instantly
    postChatEvent('reset');
    try {
      const res = await fetch('/api/chat/history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language: language.code, country: country.name, currency }),
      });
      if (!res.ok) throw new Error('failed');
      const data = await res.json();
      if (data.sessionId) setConversationId(data.sessionId);
      forceNewRef.current = false;
    } catch {
      forceNewRef.current = true; // the next message asks the server to start fresh
    }
  }, [cancel, resetConversation, setConversationId, language, country, currency]);

  const deleteMyHistory = useCallback(async (): Promise<boolean> => {
    cancel();
    try {
      const res = await fetch('/api/chat/history', { method: 'DELETE' });
      if (!res.ok) return false;
      resetConversation();
      forceNewRef.current = false;
      postChatEvent('reset');
      return true;
    } catch {
      return false;
    }
  }, [cancel, resetConversation]);

  return {
    messages,
    isLoading,
    isOpen,
    error,
    sendMessage,
    cancel,
    setOpen: handleOpen,
    startNewConversation,
    deleteMyHistory,
    clearMessages: startNewConversation,
  };
}