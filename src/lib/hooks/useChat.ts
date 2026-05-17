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
    setLoading,
    setOpen,
    setError,
    clearMessages,
  } = useChatStore();

  const { country, language, currency } = useLocationStore();

  // ── Track analytics event (fire-and-forget) ───────────────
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

  // ── Open chat with tracking ───────────────────────────────
  const handleOpen = useCallback(
    (open: boolean) => {
      setOpen(open);
      if (open) {
        trackEvent('chat_opened', { source: 'chat_widget' });
      }
    },
    [setOpen, trackEvent]
  );

  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim() || isLoading) return;

      addMessage({ role: 'user', content: content.trim() });
      setLoading(true);
      setError(null);

      try {
        const apiMessages = messages
          .filter((m) => !m.isTyping)
          .concat({
            id: 'temp',
            role: 'user',
            content,
            timestamp: new Date(),
          })
          .map((m: ChatMessage) => ({
            role: m.role,
            content: m.content,
          }));

        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: apiMessages,
            location: {
              country: country.name,
              currency,
              language: language.code,
            },
          }),
        });

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || 'Failed to get response');
        }

        const data = await response.json();

        addMessage({
          role: 'assistant',
          content: data.message,
        });

        // Track message sent
        trackEvent('chat_message_sent', {
          messageCount: apiMessages.length,
          hasResponse: true,
        });

      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Something went wrong.';
        setError(message);
        addMessage({
          role: 'assistant',
          content:
            "I'm sorry, I encountered an issue. Please try again or contact us at hello@vixtech.co.ke.",
        });

        // Track error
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
      addMessage,
      setLoading,
      setError,
      trackEvent,
    ]
  );

  return {
    messages,
    isLoading,
    isOpen,
    error,
    sendMessage,
    // expose handleOpen instead of raw setOpen so tracking fires
    setOpen: handleOpen,
    clearMessages,
  };
}