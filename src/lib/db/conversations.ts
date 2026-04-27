import { supabaseAdmin } from '@/lib/api/supabase';
import type { Conversation, Message } from '@/lib/api/supabase';
import { v4 as uuidv4 } from 'uuid';

// ─── Create or get conversation ───────────────────────────────
export async function getOrCreateConversation(
  sessionId: string,
  context?: {
    language?: string;
    country?: string;
    currency?: string;
    leadId?: string;
  }
): Promise<Conversation | null> {
  // Try to find existing
  const { data: existing } = await supabaseAdmin
    .from('conversations')
    .select('*')
    .eq('session_id', sessionId)
    .single();

  if (existing) return existing;

  // Create new
  const { data, error } = await supabaseAdmin
    .from('conversations')
    .insert({
      session_id: sessionId,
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

// ─── Save message ─────────────────────────────────────────────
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

  // Update message count
  await supabaseAdmin.rpc('increment_message_count', {
    conv_id: conversationId,
  });

  if (error) {
    console.error('Save message error:', error);
    return null;
  }

  return data;
}

// ─── Get conversation messages ────────────────────────────────
export async function getConversationMessages(
  conversationId: string
): Promise<Message[]> {
  const { data, error } = await supabaseAdmin
    .from('messages')
    .select('*')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: true });

  if (error) return [];
  return data || [];
}

// ─── End conversation ─────────────────────────────────────────
export async function endConversation(
  sessionId: string
): Promise<void> {
  await supabaseAdmin
    .from('conversations')
    .update({
      is_active: false,
      ended_at: new Date().toISOString(),
    })
    .eq('session_id', sessionId);
}