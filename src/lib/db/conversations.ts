import { supabaseAdmin } from '@/lib/api/supabase';
import type { Conversation, Message } from '@/lib/api/supabase';
import type { AgentType } from '@/lib/api/voice-provider';
import { v4 as uuidv4 } from 'uuid';

export type ConversationContext = {
  language?: string;
  country?: string;
  currency?: string;
  leadId?: string;
  visitorId?: string;
  agent?: AgentType;
};

function isActive(conversation: unknown): boolean {
  return (conversation as { is_active?: boolean } | null)?.is_active !== false;
}

function agentOf(conversation: unknown): AgentType {
  return (conversation as { agent?: string } | null)?.agent === 'nex' ? 'nex' : 'amica';
}

async function insertConversation(
  sessionId: string,
  context?: ConversationContext
): Promise<Conversation | null> {
  const { data, error } = await supabaseAdmin
    .from('conversations')
    .insert({
      session_id: sessionId,
      visitor_id: context?.visitorId ?? null,
      agent: context?.agent ?? 'amica',
      language: context?.language || 'en',
      country: context?.country,
      currency: context?.currency || 'USD',
      lead_id: context?.leadId,
      is_active: true,
    })
    .select()
    .single();

  if (error) {
    console.error('Create conversation error:', error);
    return null;
  }
  return data;
}

// ─── Original API (kept for existing callers) ─────────────────
export async function getOrCreateConversation(
  sessionId: string,
  context?: ConversationContext
): Promise<Conversation | null> {
  const { data: existing } = await supabaseAdmin
    .from('conversations')
    .select('*')
    .eq('session_id', sessionId)
    .maybeSingle();

  if (existing) return existing;
  return insertConversation(sessionId, context);
}

// ─── Visitor-scoped lookups ───────────────────────────────────
async function getVisitorConversation(
  visitorId: string,
  sessionId: string
): Promise<Conversation | null> {
  const { data } = await supabaseAdmin
    .from('conversations')
    .select('*')
    .eq('session_id', sessionId)
    .eq('visitor_id', visitorId)
    .maybeSingle();
  return data ?? null;
}

export async function getLatestActiveConversation(
  visitorId: string,
  agent: AgentType
): Promise<Conversation | null> {
  const { data } = await supabaseAdmin
    .from('conversations')
    .select('*')
    .eq('visitor_id', visitorId)
    .eq('agent', agent)
    .eq('is_active', true)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  return data ?? null;
}

/**
 * The server decides which conversation is current, per agent:
 * 1. the one the client asked for, if it belongs to this visitor, is active and is this agent's
 * 2. otherwise the visitor's latest active conversation with this agent
 * 3. otherwise a brand-new one
 */
export async function resolveConversationForVisitor(
  visitorId: string,
  agent: AgentType,
  requestedSessionId: string | undefined,
  context?: ConversationContext
): Promise<Conversation | null> {
  if (requestedSessionId) {
    const owned = await getVisitorConversation(visitorId, requestedSessionId);
    if (owned && isActive(owned) && agentOf(owned) === agent) return owned;
  }

  const latest = await getLatestActiveConversation(visitorId, agent);
  if (latest) return latest;

  return insertConversation(uuidv4(), { ...context, visitorId, agent });
}

/** Ends this agent's active chat and opens a fresh one. The other agent's chat is untouched. */
export async function startNewConversationForVisitor(
  visitorId: string,
  agent: AgentType,
  context?: ConversationContext
): Promise<Conversation | null> {
  await supabaseAdmin
    .from('conversations')
    .update({ is_active: false, ended_at: new Date().toISOString() })
    .eq('visitor_id', visitorId)
    .eq('agent', agent)
    .eq('is_active', true);

  return insertConversation(uuidv4(), { ...context, visitorId, agent });
}

/** Deletes ALL of this visitor's chats and messages. A lead record, if one exists, is NOT touched. */
export async function deleteVisitorHistory(
  visitorId: string
): Promise<{ ok: boolean; count: number }> {
  const { data: rows, error } = await supabaseAdmin
    .from('conversations')
    .select('id')
    .eq('visitor_id', visitorId);

  if (error) {
    console.error('Delete history lookup error:', error);
    return { ok: false, count: 0 };
  }
  const ids = (rows ?? []).map((r: { id: string }) => r.id);
  if (ids.length === 0) return { ok: true, count: 0 };

  const { error: msgError } = await supabaseAdmin
    .from('messages')
    .delete()
    .in('conversation_id', ids);
  if (msgError) {
    console.error('Delete messages error:', msgError);
    return { ok: false, count: 0 };
  }

  const { error: convError } = await supabaseAdmin
    .from('conversations')
    .delete()
    .in('id', ids);
  if (convError) {
    console.error('Delete conversations error:', convError);
    return { ok: false, count: 0 };
  }

  return { ok: true, count: ids.length };
}

// ─── Messages ─────────────────────────────────────────────────
export async function saveMessage(
  conversationId: string,
  message: {
    role: 'user' | 'assistant' | 'system';
    content: string;
    aiProvider?: string;
    responseTimeMs?: number;
    language?: string;
  }
): Promise<Message | null> {
  const { data, error } = await supabaseAdmin
    .from('messages')
    .insert({
      conversation_id: conversationId,
      role: message.role,
      content: message.content,
      ai_provider: message.aiProvider,
      response_time_ms: message.responseTimeMs,
      language: message.language || 'en',
    })
    .select()
    .single();

  if (error) {
    console.error('Save message error:', error);
    return null;
  }

  const { error: rpcError } = await supabaseAdmin.rpc('increment_message_count', {
    conv_id: conversationId,
  });
  if (rpcError) console.error('Increment message count error:', rpcError);

  return data;
}

/** With `limit`, returns the most recent N messages (oldest first). Without it, returns all. */
export async function getConversationMessages(
  conversationId: string,
  limit?: number
): Promise<Message[]> {
  if (limit) {
    const { data, error } = await supabaseAdmin
      .from('messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: false })
      .limit(limit);
    if (error) return [];
    return (data ?? []).reverse();
  }

  const { data, error } = await supabaseAdmin
    .from('messages')
    .select('*')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: true });

  if (error) return [];
  return data || [];
}

export async function endConversation(sessionId: string): Promise<void> {
  await supabaseAdmin
    .from('conversations')
    .update({ is_active: false, ended_at: new Date().toISOString() })
    .eq('session_id', sessionId);
}