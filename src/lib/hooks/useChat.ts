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

  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim() || isLoading) return;

      // Add user message
      addMessage({ role: 'user', content: content.trim() });
      setLoading(true);
      setError(null);

      try {
        // Build messages for API
        const apiMessages = messages
          .filter((m) => !m.isTyping)
          .concat({ id: 'temp', role: 'user', content, timestamp: new Date() })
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

      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Something went wrong.';
        setError(message);
        addMessage({
          role: 'assistant',
          content: "I'm sorry, I encountered an issue. Please try again or contact us at hello@vixtech.co.ke.",
        });
      } finally {
        setLoading(false);
      }
    },
    [messages, isLoading, country, language, currency, addMessage, setLoading, setError]
  );

  return {
    messages,
    isLoading,
    isOpen,
    error,
    sendMessage,
    setOpen,
    clearMessages,
  };
}