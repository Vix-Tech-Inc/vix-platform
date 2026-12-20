import { create } from 'zustand';

export type MessageStatus = 'sending' | 'delivered' | 'read' | 'error';

export interface FileAttachment {
  name: string;
  size: number;
  type: string;
  status: 'uploading' | 'processing' | 'ready' | 'error';
  progress?: number;
  error?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  isTyping?: boolean;
  isError?: boolean; // apology / failure bubbles, never sent back to the model
  status?: MessageStatus;
  attachment?: FileAttachment;
}

interface ChatStore {
  messages: ChatMessage[];
  isLoading: boolean;
  isOpen: boolean;
  error: string | null;
  conversationId: string | null;

  addMessage: (message: Omit<ChatMessage, 'id' | 'timestamp'>) => string;
  updateMessage: (id: string, patch: Partial<ChatMessage>) => void;
  appendToMessage: (id: string, chunk: string) => void;
  setMessages: (messages: ChatMessage[]) => void;
  setLoading: (loading: boolean) => void;
  setOpen: (open: boolean) => void;
  setError: (error: string | null) => void;
  resetConversation: () => void;
  clearMessages: () => void;
  setConversationId: (id: string | null) => void;
}

function makeWelcome(): ChatMessage {
  return {
    id: 'welcome',
    role: 'assistant',
    content:
      "Hi! I'm Amica, your AI assistant. I can help you explore our Software Development, Data Analytics, and AI solutions. What can I help you with today?",
    timestamp: new Date(),
  };
}

export const useChatStore = create<ChatStore>((set, get) => ({
  messages: [makeWelcome()],
  isLoading: false,
  isOpen: false,
  error: null,
  conversationId: null,

  addMessage: (message) => {
    const id = `msg-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    set((state) => ({
      messages: [...state.messages, { ...message, id, timestamp: new Date() }],
    }));
    return id;
  },

  updateMessage: (id, patch) =>
    set((state) => ({
      messages: state.messages.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    })),

  appendToMessage: (id, chunk) =>
    set((state) => ({
      messages: state.messages.map((m) =>
        m.id === id ? { ...m, content: m.content + chunk, isTyping: false } : m
      ),
    })),

  setMessages: (messages) => set({ messages: messages.length ? messages : [makeWelcome()] }),

  setLoading: (loading) => set({ isLoading: loading }),
  setOpen: (open) => set({ isOpen: open }),
  setError: (error) => set({ error }),

  resetConversation: () =>
    set({ messages: [makeWelcome()], conversationId: null, error: null, isLoading: false }),

  clearMessages: () => get().resetConversation(),

  setConversationId: (id) => set({ conversationId: id }),
}));