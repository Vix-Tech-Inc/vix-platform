import { NextRequest } from 'next/server';
import { resolveVisitor, newVisitorId, responseHeaders } from '@/lib/api/visitor';
import {
  getLatestActiveConversation,
  getConversationMessages,
  startNewConversationForVisitor,
  deleteVisitorHistory,
} from '@/lib/db/conversations';

export const dynamic = 'force-dynamic';

type Row = { id: string; role: string; content: string; created_at: string };

function json(body: unknown, status: number, visitorId: string) {
  return new Response(JSON.stringify(body), {
    status,
    headers: responseHeaders(visitorId, {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    }),
  });
}

// GET: the visitor's latest conversation, for page refresh / returning visits / second tab
export async function GET(request: NextRequest) {
  const visitorId = resolveVisitor(request);
  try {
    const conversation = await getLatestActiveConversation(visitorId);
    if (!conversation) return json({ sessionId: null, messages: [] }, 200, visitorId);

    const rows = (await getConversationMessages(conversation.id, 100)) as unknown as Row[];
    const messages = rows
      .filter((r) => r.role === 'user' || r.role === 'assistant')
      .map((r) => ({
        id: r.id,
        role: r.role as 'user' | 'assistant',
        content: r.content,
        createdAt: r.created_at,
      }));

    return json({ sessionId: conversation.session_id, messages }, 200, visitorId);
  } catch (error) {
    console.error('History load error:', error);
    return json({ error: 'Could not load history.' }, 500, visitorId);
  }
}

// POST: "New conversation": ends the current one and opens a fresh one
export async function POST(request: NextRequest) {
  const visitorId = resolveVisitor(request);
  try {
    const body = (await request.json().catch(() => ({}))) as {
      language?: string;
      country?: string;
      currency?: string;
    };
    const conversation = await startNewConversationForVisitor(visitorId, {
      language: body.language,
      country: body.country,
      currency: body.currency,
      visitorId,
    });
    if (!conversation) return json({ error: 'Could not start a new conversation.' }, 500, visitorId);
    return json({ sessionId: conversation.session_id }, 200, visitorId);
  } catch (error) {
    console.error('New conversation error:', error);
    return json({ error: 'Could not start a new conversation.' }, 500, visitorId);
  }
}

// DELETE: erase this visitor's chat history, then give them a fresh anonymous ID
export async function DELETE(request: NextRequest) {
  const visitorId = resolveVisitor(request);
  try {
    const result = await deleteVisitorHistory(visitorId);
    if (!result.ok) return json({ error: 'Could not delete history.' }, 500, visitorId);
    return json({ deleted: result.count }, 200, newVisitorId());
  } catch (error) {
    console.error('Delete history error:', error);
    return json({ error: 'Could not delete history.' }, 500, visitorId);
  }
}