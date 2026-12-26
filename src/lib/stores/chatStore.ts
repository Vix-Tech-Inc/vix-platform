import { create } from 'zustand';
import type { AgentType } from '@/lib/api/voice-provider';

export type ThreadId = AgentType;
export const THREAD_IDS: ThreadId[] = ['amica', 'nex'];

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

export interface Thread {
  messages: ChatMessage[];
  conversationId: string | null;
  unread: number;
}

type Threads = Record<ThreadId, Thread>;

interface ChatStore {
  threads: Threads;
  activeThread: ThreadId;
  loadingThread: ThreadId | null;
  isOpen: boolean;
  error: string | null;

  addMessage: (
    message: Omit<ChatMessage, 'id' | 'timestamp'>,
    thread?: ThreadId
  ) => string;
  updateMessage: (id: string, patch: Partial<ChatMessage>) => void;
  appendToMessage: (id: string, chunk: string) => void;
  setThreadMessages: (thread: ThreadId, messages: ChatMessage[]) => void;
  setConversationId: (thread: ThreadId, id: string | null) => void;
  setActiveThread: (thread: ThreadId) => void;
  setLoadingThread: (thread: ThreadId | null) => void;
  setOpen: (open: boolean) => void;
  setError: (error: string | null) => void;
  resetThread: (thread: ThreadId) => void;
  resetAll: () => void;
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

function emptyThread(id: ThreadId): Thread {
  return {
    messages: id === 'amica' ? [makeWelcome()] : [],
    conversationId: null,
    unread: 0,
  };
}

function mapMessages(
  threads: Threads,
  fn: (m: ChatMessage) => ChatMessage
): Threads {
  return {
    amica: { ...threads.amica, messages: threads.amica.messages.map(fn) },
    nex: { ...threads.nex, messages: threads.nex.messages.map(fn) },
  };
}

export const useChatStore = create<ChatStore>((set, get) => ({
  threads: { amica: emptyThread('amica'), nex: emptyThread('nex') },
  activeThread: 'amica',
  loadingThread: null,
  isOpen: false,
  error: null,

  addMessage: (message, thread) => {
    const target = thread ?? get().activeThread;
    const id = `msg-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    set((state) => {
      const current = state.threads[target];
      const arrivedInBackground =
        target !== state.activeThread &&
        message.role === 'assistant' &&
        !message.attachment;
      return {
        threads: {
          ...state.threads,
          [target]: {
            ...current,
            messages: [
              ...current.messages,
              { ...message, id, timestamp: new Date() },
            ],
            unread: arrivedInBackground ? current.unread + 1 : current.unread,
          },
        },
      };
    });
    return id;
  },

  updateMessage: (id, patch) =>
    set((state) => ({
      threads: mapMessages(state.threads, (m) =>
        m.id === id ? { ...m, ...patch } : m
      ),
    })),

  appendToMessage: (id, chunk) =>
    set((state) => ({
      threads: mapMessages(state.threads, (m) =>
        m.id === id ? { ...m, content: m.content + chunk, isTyping: false } : m
      ),
    })),

  setThreadMessages: (thread, messages) =>
    set((state) => {
      const list = messages.filter((m) => m.id !== 'welcome');
      let next = list;
      if (thread === 'amica') {
        const welcome = makeWelcome();
        // Sits just before the first saved message, so the date label above it is right
        if (list.length)
          welcome.timestamp = new Date(
            new Date(list[0].timestamp).getTime() - 1000
          );
        next = [welcome, ...list];
      }
      return {
        threads: {
          ...state.threads,
          [thread]: { ...state.threads[thread], messages: next },
        },
      };
    }),

  setConversationId: (thread, id) =>
    set((state) => ({
      threads: {
        ...state.threads,
        [thread]: { ...state.threads[thread], conversationId: id },
      },
    })),

  setActiveThread: (thread) =>
    set((state) => ({
      activeThread: thread,
      threads: {
        ...state.threads,
        [thread]: { ...state.threads[thread], unread: 0 },
      },
    })),

  setLoadingThread: (thread) => set({ loadingThread: thread }),
  setOpen: (open) => set({ isOpen: open }),
  setError: (error) => set({ error }),

  resetThread: (thread) =>
    set((state) => ({
      threads: { ...state.threads, [thread]: emptyThread(thread) },
      // an emptied Nex chat has nothing to show, so fall back to Amica
      activeThread:
        thread === 'nex' && state.activeThread === 'nex'
          ? 'amica'
          : state.activeThread,
      loadingThread:
        state.loadingThread === thread ? null : state.loadingThread,
      error: null,
    })),

  resetAll: () =>
    set({
      threads: { amica: emptyThread('amica'), nex: emptyThread('nex') },
      activeThread: 'amica',
      loadingThread: null,
      error: null,
    }),
}));
