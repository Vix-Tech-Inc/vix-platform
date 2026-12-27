import { NextRequest, after } from 'next/server';
import { z } from 'zod';
import {
  streamChat,
  buildLocationAwarePrompt,
  type AIStreamChunk,
} from '@/lib/api/ai-provider';
import { buildNexPrompt, amicaHandoffLine, scriptedStream } from '@/lib/api/agent-prompts';
import {
  resolveConversationForVisitor,
  startNewConversationForVisitor,
  saveMessage,
} from '@/lib/db/conversations';
import { trackEvent } from '@/lib/db/analytics';
import { resolveVisitor, responseHeaders } from '@/lib/api/visitor';

const SESSION_MARKER = '__SESSION__:';

const chatSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().min(1).max(4000),
      })
    )
    .min(1)
    .max(50),
  agent: z.enum(['amica', 'nex']).default('amica'),
  sessionId: z.string().max(64).optional(),
  newConversation: z.boolean().optional(),
  handoffTo: z.literal('nex').optional(), // Amica's thread: say the handover line, don't call the AI
  handoffReturning: z.boolean().optional(), // Nex already has a chat with this visitor
  handoffIntro: z.boolean().optional(), // Nex's thread: he has just joined
  location: z
    .object({
      country: z.string().optional(),
      countryCode: z.string().optional(),
      currency: z.string().optional(),
      language: z.string().optional(),
    })
    .optional(),
});

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();

  if (rateLimitMap.size > 5000) {
    for (const [key, value] of rateLimitMap) {
      if (now > value.resetAt) rateLimitMap.delete(key);
    }
  }

  const limit = rateLimitMap.get(ip);
  if (!limit || now > limit.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + 60000 });
    return true;
  }
  if (limit.count >= 20) return false;
  limit.count++;
  return true;
}

function errorResponse(message: string, status: number, visitorId?: string) {
  const base = { 'Content-Type': 'application/json' };
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: visitorId ? responseHeaders(visitorId, base) : base,
  });
}

export async function POST(request: NextRequest) {
  try {
    const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
    if (!checkRateLimit(ip)) {
      return errorResponse('Too many requests. Please wait a moment.', 429);
    }

    const body = await request.json().catch(() => null);
    const parsed = chatSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse('Invalid request format.', 400);
    }

    const {
      messages,
      location,
      sessionId,
      newConversation,
      agent,
      handoffTo,
      handoffReturning,
      handoffIntro,
    } = parsed.data;
    const visitorId = resolveVisitor(request);
    const startTime = Date.now();

    const context = {
      language: location?.language,
      country: location?.country,
      currency: location?.currency,
      visitorId,
      agent,
    };

    // Resolved in PARALLEL with the AI request, so the database never delays the first token
    const conversationPromise = (
      newConversation
        ? startNewConversationForVisitor(visitorId, agent, context)
        : resolveConversationForVisitor(visitorId, agent, sessionId, context)
    ).catch((err) => {
      console.error('Conversation lookup failed (chat continues without saving):', err);
      return null;
    });

    const lastUserMessage = messages[messages.length - 1];
    const handingOff =
      agent === 'amica' && handoffTo === 'nex' && lastUserMessage?.role === 'user';
    const provider = handingOff ? 'scripted' : process.env.AI_PROVIDER || 'mock';

    const systemPromptOverride =
      agent === 'nex'
        ? buildNexPrompt(
            {
              country: location?.country,
              currency: location?.currency,
              language: location?.language,
            },
            !!handoffIntro
          )
        : buildLocationAwarePrompt(location?.country, location?.currency, location?.language);

    const makeSource = (): AsyncGenerator<AIStreamChunk> =>
      handingOff
        ? scriptedStream(amicaHandoffLine(lastUserMessage.content, !!handoffReturning))
        : streamChat(messages, { systemPromptOverride });

    // The AI request starts now. Wait for its first words BEFORE answering the browser, so a
    // failing provider becomes a clear error instead of an empty reply.
    const generator = makeSource();
    const firstChunkPromise = generator.next();
    firstChunkPromise.catch(() => {}); // handled just below; avoids an early unhandled-rejection warning

    let first: IteratorResult<AIStreamChunk>;
    try {
      first = await firstChunkPromise;
    } catch (err) {
      console.error(`[chat] ${provider} failed before the first token:`, err);
      trackEvent({
        eventType: 'chat',
        eventName: 'provider_error',
        properties: { provider, agent },
        sessionId: visitorId,
        country: location?.country,
        countryCode: location?.countryCode,
        language: location?.language,
      }).catch(console.error);
      return errorResponse(
        'The assistant is temporarily unavailable. Please try again in a moment.',
        503,
        visitorId
      );
    }

    if (first.done) {
      console.error(`[chat] ${provider} returned an empty reply`);
      return errorResponse('The assistant returned an empty reply. Please try again.', 503, visitorId);
    }

    const conversation = await conversationPromise;

    // The provider answered, so it is now safe to keep the visitor's message
    if (conversation && lastUserMessage?.role === 'user') {
      saveMessage(conversation.id, {
        role: 'user',
        content: lastUserMessage.content,
        language: location?.language,
      }).catch(console.error);
    }

    const encoder = new TextEncoder();
    let fullText = '';
    let cancelled = false;

    // Keeps the serverless function alive until the saves below have finished
    let finishPersistence: () => void = () => {};
    const persistenceDone = new Promise<void>((resolve) => {
      finishPersistence = resolve;
    });
    after(() => persistenceDone);

    const readable = new ReadableStream({
      async start(controller) {
        try {
          controller.enqueue(
            encoder.encode(`${SESSION_MARKER}${conversation?.session_id ?? ''}\n`)
          );

          let result: IteratorResult<AIStreamChunk> = first;
          while (!result.done && !cancelled) {
            fullText += result.value.text;
            controller.enqueue(encoder.encode(result.value.text));
            result = await generator.next();
          }

          if (cancelled) {
            await generator.return(undefined);
            return; // the visitor cancelled: don't save a half-written reply
          }

          controller.close();

          const responseTime = Date.now() - startTime;
          if (conversation && fullText) {
            await saveMessage(conversation.id, {
              role: 'assistant',
              content: fullText,
              aiProvider: provider,
              responseTimeMs: responseTime,
              language: location?.language,
            }).catch(console.error);
          }

          await trackEvent({
            eventType: 'chat',
            eventName: handingOff ? 'agent_handoff' : 'message_sent',
            properties: {
              provider,
              agent,
              responseTime,
              messageCount: messages.length,
            },
            sessionId: conversation?.session_id ?? visitorId,
            country: location?.country,
            countryCode: location?.countryCode,
            language: location?.language,
          }).catch(console.error);
        } catch (err) {
          console.error('Stream error:', err);
          try {
            controller.error(err);
          } catch {}
        } finally {
          finishPersistence();
        }
      },
      cancel() {
        cancelled = true;
      },
    });

    return new Response(readable, {
      headers: responseHeaders(visitorId, {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-cache',
      }),
    });
  } catch (error) {
    console.error('Chat API error:', error);
    return errorResponse('Something went wrong. Please try again.', 500);
  }
}