'use client';

import { useEffect, useRef } from 'react';
import { useChatStore, type ChatMessage } from '@/lib/stores/chatStore';

type ChatEvent = 'sync' | 'reset';

const CHANNEL_NAME = 'vix-chat';
let channel: BroadcastChannel | null = null;

function getChannel(): BroadcastChannel | null {
  if (typeof window === 'undefined' || !('BroadcastChannel' in window)) return null;
  channel ??= new BroadcastChannel(CHANNEL_NAME);
  return channel;
}

/** Tells the visitor's other tabs that something changed. */
export function postChatEvent(type: ChatEvent) {
  getChannel()?.postMessage({ type });
}

type ServerMessage = { id: string; role: 'user' | 'assistant'; content: string; createdAt: string };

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

async function loadHistory() {
  if (Date.now() - lastFetchAt < 1500) return; // focus + visibilitychange often fire together
  lastFetchAt = Date.now();
  const ticket = ++requestCounter;

  let data: { sessionId: string | null; messages: ServerMessage[] };
  try {
    const res = await fetch('/api/chat/history', { cache: 'no-store' });
    if (!res.ok) return;
    data = await res.json();
  } catch {
    return; // worst case the visitor just sees the welcome message
  }
  if (ticket !== requestCounter) return;

  const state = useChatStore.getState();

  // Never touch a chat that is mid-send or mid-upload
  const busy =
    state.isLoading ||
    state.messages.some(
      (m) =>
        m.isTyping ||
        m.status === 'sending' ||
        m.attachment?.status === 'uploading' ||
        m.attachment?.status === 'processing'
    );
  if (busy) return;

  if (data.sessionId && !state.conversationId) state.setConversationId(data.sessionId);

  // File bubbles and their analysis only exist in this tab for now, so don't replace them
  if (state.messages.some((m) => m.attachment)) return;

  // History only ever grows: a refresh can add what another tab wrote, but never remove anything
  const localCount = state.messages.filter((m) => m.id !== 'welcome').length;
  if (data.messages.length <= localCount) return;

  if (data.sessionId) state.setConversationId(data.sessionId);
  state.setMessages(toChatMessages(data.messages));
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

  // Other tabs: "sync" = new messages exist, "reset" = new conversation or history deleted
  useEffect(() => {
    const ch = getChannel();
    if (!ch) return;
    const onMessage = (event: MessageEvent<{ type?: ChatEvent }>) => {
      if (event.data?.type === 'reset') {
        useChatStore.getState().resetConversation();
      } else if (event.data?.type === 'sync' && openRef.current) {
        lastFetchAt = 0; // an explicit sync bypasses the throttle
        void loadHistory();
      }
    };
    ch.addEventListener('message', onMessage);
    return () => ch.removeEventListener('message', onMessage);
  }, []);
}