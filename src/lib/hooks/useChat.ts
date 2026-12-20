import { useCallback } from 'react';
import { useChatStore, type ChatMessage } from '@/lib/stores/chatStore';
import { useLocationStore } from '@/lib/stores/locationStore';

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
    clearMessages,
    setConversationId,
    conversationId,
  } = useChatStore();

  const { country, language, currency } = useLocationStore();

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

  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim() || isLoading) return;

      // ── Tick state 1: single gray — message added, request about to go out
      const userMessageId = addMessage({
        role: 'user',
        content: content.trim(),
        status: 'sending',
      });

      setLoading(true);
      setError(null);

      const apiMessages = messages
        .filter((m) => !m.isTyping && m.id !== 'welcome')
        .concat({
          id: 'temp',
          role: 'user',
          content: content.trim(),
          timestamp: new Date(),
        })
        .map((m: ChatMessage) => ({ role: m.role, content: m.content }));

      let assistantMessageId: string | null = null;

      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: apiMessages,
            sessionId: conversationId ?? undefined,
            location: {
              country: country.name,
              currency,
              language: language.code,
            },
          }),
        });

        if (!response.ok || !response.body) {
          const data = await response.json().catch(() => ({}));
          throw new Error(data.error || 'Failed to get response');
        }

        // ── Tick state 2: double gray — server accepted it, AI is processing
        updateMessage(userMessageId, { status: 'delivered' });

        // Placeholder assistant bubble appears now — this drives the
        // "Amica is typing..." indicator in MessageList
        assistantMessageId = addMessage({
          role: 'assistant',
          content: '',
          isTyping: true,
        });

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let sessionCaptured = false;
        let markedRead = false;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          if (!sessionCaptured) {
            const newlineIdx = buffer.indexOf('\n');
            if (newlineIdx === -1) continue; // wait for the rest of the marker line
            const sessionLine = buffer.slice(0, newlineIdx);
            if (sessionLine.startsWith('__SESSION__:')) {
              setConversationId(sessionLine.replace('__SESSION__:', ''));
            }
            buffer = buffer.slice(newlineIdx + 1);
            sessionCaptured = true;
          }

          if (buffer) {
            if (!markedRead) {
              // ── Tick state 3: double blue — AI has started responding
              updateMessage(userMessageId, { status: 'read' });
              markedRead = true;
            }
            appendToMessage(assistantMessageId, buffer);
            buffer = '';
          }
        }

        trackEvent('chat_message_sent', {
          messageCount: apiMessages.length,
          hasResponse: true,
        });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Something went wrong.';
        setError(message);
        updateMessage(userMessageId, { status: 'error' });

        if (assistantMessageId) {
          updateMessage(assistantMessageId, {
            content:
              "I'm sorry, I encountered an issue. Please try again or contact us at hello@vixtech.co.ke.",
            isTyping: false,
          });
        } else {
          addMessage({
            role: 'assistant',
            content:
              "I'm sorry, I encountered an issue. Please try again or contact us at hello@vixtech.co.ke.",
          });
        }
        trackEvent('chat_error', { error: message });
      } finally {
        setLoading(false);
      }
    },
    [
      messages,
      isLoading,
      country,
      language,
      currency,
      conversationId,
      addMessage,
      updateMessage,
      appendToMessage,
      setLoading,
      setError,
      setConversationId,
      trackEvent,
    ]
  );

  return {
    messages,
    isLoading,
    isOpen,
    error,
    sendMessage,
    setOpen: handleOpen,
    clearMessages,
  };
}
