import { NextRequest } from 'next/server';
import { chat } from '@/lib/api/ai-provider';
import { supabaseAdmin } from '@/lib/api/supabase';

export const dynamic = 'force-dynamic';

const present = (value?: string) => Boolean(value && value.trim());

export async function GET(request: NextRequest) {
  const expected = process.env.DIAGNOSTICS_TOKEN;
  const given = request.nextUrl.searchParams.get('token');
  if (!expected || given !== expected) return new Response('Not found', { status: 404 });

  const groqKey = process.env.GROQ_API_KEY ?? '';
  const env = {
    nodeEnv: process.env.NODE_ENV,
    aiProvider: process.env.AI_PROVIDER ?? '(unset: defaults to mock)',
    groqKeyPresent: present(groqKey),
    groqKeyPrefix: groqKey ? groqKey.slice(0, 8) : null, // compare with your newest key
    groqModel: process.env.GROQ_MODEL ?? '(unset: defaults to openai/gpt-oss-20b,openai/gpt-oss-120b)',
    mockFallbackEnabled: process.env.AI_ALLOW_MOCK_FALLBACK === 'true',
    supabaseUrlPresent: present(process.env.NEXT_PUBLIC_SUPABASE_URL),
    supabaseServiceKeyPresent: present(process.env.SUPABASE_SERVICE_ROLE_KEY),
    voiceProvider: process.env.NEXT_PUBLIC_VOICE_PROVIDER ?? '(unset)',
  };

  // A tiny real AI call
  const started = Date.now();
  let ai: Record<string, unknown>;
  try {
    const reply = await chat([{ role: 'user', content: 'Reply with the single word: ok' }], {
      systemPromptOverride: 'You reply with one word.',
      knowledge: false,
      maxTokens: 20,
      temperature: 0,
    });
    ai = {
      ok: reply.text.trim().length > 0,
      provider: reply.provider,
      reply: reply.text.slice(0, 60),
      ms: Date.now() - started,
    };
  } catch (error) {
    const e = error as { status?: number; message?: string };
    ai = {
      ok: false,
      status: e?.status ?? null,
      message: (e?.message ?? String(error)).slice(0, 300),
      ms: Date.now() - started,
    };
  }

  // Database: columns and function the chat relies on
  const columns = await supabaseAdmin
    .from('conversations')
    .select('id, visitor_id, agent, message_count')
    .limit(1);
  const messagesTable = await supabaseAdmin.from('messages').select('id').limit(1);
  const counter = await supabaseAdmin.rpc('increment_message_count', {
    conv_id: '00000000-0000-0000-0000-000000000000', // matches no row, so nothing changes
  });

  const db = {
    conversationsColumns: columns.error ? { ok: false, message: columns.error.message } : { ok: true },
    messagesTable: messagesTable.error ? { ok: false, message: messagesTable.error.message } : { ok: true },
    incrementMessageCount: counter.error
      ? { ok: false, code: counter.error.code, message: counter.error.message }
      : { ok: true },
  };

  return Response.json({ env, ai, db }, { headers: { 'Cache-Control': 'no-store' } });
}