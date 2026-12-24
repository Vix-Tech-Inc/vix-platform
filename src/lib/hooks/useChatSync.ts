'use client';

import { useEffect, useRef } from 'react';
import {
  useChatStore,
  THREAD_IDS,
  type ChatMessage,
  type ThreadId,
} from '@/lib/stores/chatStore';

type ChatEvent = { type: 'sync' } | { type: 'reset'; agent?: ThreadId };

const CHANNEL_NAME = 'vix-chat';
let channel: BroadcastChannel | null = null;

function getChannel(): BroadcastChannel | null {
  if (typeof window === 'undefined' || !('BroadcastChannel' in window)) return null;
  channel ??= new BroadcastChannel(CHANNEL_NAME);
  return channel;
}

/** Tells the visitor's other tabs that something changed. */
export function postChatEvent(type: 'sync' | 'reset', agent?: ThreadId) {
  const event: ChatEvent = type === 'reset' ? { type: 'reset', agent } : { type: 'sync' };
  getChannel()?.postMessage(event);
}

type ServerMessage = { id: string; role: 'user' | 'assistant'; content: string; createdAt: string };
type ServerThread = { sessionId: string; messages: ServerMessage[] } | null;
type HistoryResponse = { threads: Record<ThreadId, ServerThread>; lastActive: ThreadId | null };

function toChatMessages(rows: ServerMessage[]): ChatMessage[] {
  return rows.map((r) => ({
    id: `db-${r.id}`,
    role: r.role,
    content: r.content,
    timestamp: new Date(r.createdAt),
    ...(r.role === 'user' ? { status: 'read' as const } : {}),
  }));
}

let requestCounter = 0;
let lastFetchAt = 0;
let initialised = false; // reopen the last-used chat only once per page load

async function loadHistory() {
  if (Date.now() - lastFetchAt < 1500) return; // focus + visibilitychange often fire together
  lastFetchAt = Date.now();
  const ticket = ++requestCounter;

  let data: HistoryResponse;
  try {
    const res = await fetch('/api/chat/history', { cache: 'no-store' });
    if (!res.ok) return;
    data = await res.json();
  } catch {
    return; // worst case the visitor just sees the welcome message
  }
  if (ticket !== requestCounter || !data.threads) return;

  const state = useChatStore.getState();

  // Never touch chats that are mid-send or mid-upload
  const busy =
    state.loadingThread !== null ||
    THREAD_IDS.some((id) =>
      state.threads[id].messages.some(
        (m) =>
          m.isTyping ||
          m.status === 'sending' ||
          m.attachment?.status === 'uploading' ||
          m.attachment?.status === 'processing'
      )
    );
  if (busy) return;

  for (const id of THREAD_IDS) {
    const remote = data.threads[id];
    if (!remote) continue;
    const local = state.threads[id];

    if (!local.conversationId) state.setConversationId(id, remote.sessionId);

    // File bubbles and their analysis only exist in this tab for now, so don't replace them
    if (local.messages.some((m) => m.attachment)) continue;

    // History only ever grows: a refresh can add what another tab wrote, but never remove anything
    const localCount = local.messages.filter((m) => m.id !== 'welcome').length;
    if (remote.messages.length <= localCount) continue;

    state.setConversationId(id, remote.sessionId);
    state.setThreadMessages(id, toChatMessages(remote.messages));
  }

  if (!initialised) {
    initialised = true;
    if (data.lastActive && data.lastActive !== state.activeThread) {
      state.setActiveThread(data.lastActive);
    }
  }
}

export function useChatSync(isOpen: boolean) {
  const openRef = useRef(isOpen);
  useEffect(() => {
    openRef.current = isOpen;
  });

  // Load (or refresh) history whenever the widget opens
  useEffect(() => {
    if (isOpen) void loadHistory();
  }, [isOpen]);

  // Refresh when the visitor comes back to this tab
  useEffect(() => {
    if (!isOpen) return;
    const refresh = () => {
      if (document.visibilityState === 'visible') void loadHistory();
    };
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, [isOpen]);

  // Other tabs: "sync" = new messages exist, "reset" = a chat was restarted or history deleted
  useEffect(() => {
    const ch = getChannel();
    if (!ch) return;
    const onMessage = (event: MessageEvent<ChatEvent>) => {
      const data = event.data;
      if (!data) return;
      if (data.type === 'reset') {
        const store = useChatStore.getState();
        if (data.agent) store.resetThread(data.agent);
        else store.resetAll();
      } else if (data.type === 'sync' && openRef.current) {
        lastFetchAt = 0; // an explicit sync bypasses the throttle
        void loadHistory();
      }
    };
    ch.addEventListener('message', onMessage);
    return () => ch.removeEventListener('message', onMessage);
  }, []);
}