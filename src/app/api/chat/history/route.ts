import { NextRequest } from 'next/server';
import { resolveVisitor, newVisitorId, responseHeaders } from '@/lib/api/visitor';
import {
  getLatestActiveConversation,
  getConversationMessages,
  startNewConversationForVisitor,
  deleteVisitorHistory,
} from '@/lib/db/conversations';
import type { AgentType } from '@/lib/api/voice-provider';

export const dynamic = 'force-dynamic';

type Row = { id: string; role: string; content: string; created_at: string };
type ThreadPayload = {
  sessionId: string;
  messages: { id: string; role: 'user' | 'assistant'; content: string; createdAt: string }[];
};

const AGENT_IDS: AgentType[] = ['amica', 'nex'];

function json(body: unknown, status: number, visitorId: string) {
  return new Response(JSON.stringify(body), {
    status,
    headers: responseHeaders(visitorId, {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    }),
  });
}

// GET: both of the visitor's chats, for page refresh / returning visits / another tab
export async function GET(request: NextRequest) {
  const visitorId = resolveVisitor(request);
  try {
    const entries = await Promise.all(
      AGENT_IDS.map(async (agent): Promise<[AgentType, ThreadPayload | null]> => {
        const conversation = await getLatestActiveConversation(visitorId, agent);
        if (!conversation) return [agent, null];

        const rows = (await getConversationMessages(conversation.id, 100)) as unknown as Row[];
        const messages = rows
          .filter((r) => r.role === 'user' || r.role === 'assistant')
          .map((r) => ({
            id: r.id,
            role: r.role as 'user' | 'assistant',
            content: r.content,
            createdAt: r.created_at,
          }));

        return [agent, { sessionId: conversation.session_id, messages }];
      })
    );

    const threads = Object.fromEntries(entries) as Record<AgentType, ThreadPayload | null>;

    // The chat whose newest message is most recent is the one to reopen
    let lastActive: AgentType | null = null;
    let newest = 0;
    for (const agent of AGENT_IDS) {
      const msgs = threads[agent]?.messages ?? [];
      const last = msgs[msgs.length - 1];
      const time = last ? new Date(last.createdAt).getTime() : 0;
      if (time > newest) {
        newest = time;
        lastActive = agent;
      }
    }

    return json({ threads, lastActive }, 200, visitorId);
  } catch (error) {
    console.error('History load error:', error);
    return json({ error: 'Could not load history.' }, 500, visitorId);
  }
}

// POST: "New conversation" for one agent's chat. The other agent's chat is untouched.
export async function POST(request: NextRequest) {
  const visitorId = resolveVisitor(request);
  try {
    const body = (await request.json().catch(() => ({}))) as {
      agent?: string;
      language?: string;
      country?: string;
      currency?: string;
    };
    const agent: AgentType = body.agent === 'nex' ? 'nex' : 'amica';

    const conversation = await startNewConversationForVisitor(visitorId, agent, {
      language: body.language,
      country: body.country,
      currency: body.currency,
      visitorId,
      agent,
    });
    if (!conversation) return json({ error: 'Could not start a new conversation.' }, 500, visitorId);
    return json({ sessionId: conversation.session_id }, 200, visitorId);
  } catch (error) {
    console.error('New conversation error:', error);
    return json({ error: 'Could not start a new conversation.' }, 500, visitorId);
  }
}

// DELETE: erase ALL of this visitor's chats, then give them a fresh anonymous ID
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