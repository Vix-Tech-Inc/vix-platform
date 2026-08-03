import { NextRequest } from 'next/server';
import { z } from 'zod';
import { streamChat, buildLocationAwarePrompt } from '@/lib/api/ai-provider';
import { getOrCreateConversation, saveMessage } from '@/lib/db/conversations';
import { trackEvent } from '@/lib/db/analytics';
import { v4 as uuidv4 } from 'uuid';

const chatSchema = z.object({
  messages: z.array(
    z.object({
      role: z.enum(['user', 'assistant']),
      content: z.string().min(1).max(4000),
    })
  ).min(1).max(50),
  conversationId: z.string().optional(),
  sessionId: z.string().optional(),
  location: z.object({
    country: z.string().optional(),
    countryCode: z.string().optional(),
    currency: z.string().optional(),
    language: z.string().optional(),
  }).optional(),
});

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const limit = rateLimitMap.get(ip);
  if (!limit || now > limit.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + 60000 });
    return true;
  }
  if (limit.count >= 20) return false;
  limit.count++;
  return true;
}

function errorResponse(message: string, status: number) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const ip = request.headers.get('x-forwarded-for') || 'unknown';
    if (!checkRateLimit(ip)) {
      return errorResponse('Too many requests. Please wait a moment.', 429);
    }

    // Parse and validate request
    const body = await request.json();
    const parsed = chatSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse('Invalid request format.', 400);
    }

    const { messages, location, sessionId } = parsed.data;
    const session = sessionId || uuidv4();
    const startTime = Date.now();

    const conversation = await getOrCreateConversation(session, {
      language: location?.language,
      country: location?.country,
      currency: location?.currency,
    });

    const lastUserMessage = messages[messages.length - 1];
    if (conversation && lastUserMessage?.role === 'user') {
      saveMessage(conversation.id, {
        role: 'user',
        content: lastUserMessage.content,
        language: location?.language,
      }).catch(console.error);
    }

    const systemPromptOverride = buildLocationAwarePrompt(
      location?.country,
      location?.currency,
      location?.language
    );

    const encoder = new TextEncoder();
    let fullText = '';

    const readable = new ReadableStream({
      async start(controller) {
        try {
          controller.enqueue(encoder.encode(`__SESSION__:${session}\n`));

          for await (const chunk of streamChat(messages, { systemPromptOverride })) {
            fullText += chunk.text;
            controller.enqueue(encoder.encode(chunk.text));
          }

          controller.close();

          const responseTime = Date.now() - startTime;
          if (conversation) {
            saveMessage(conversation.id, {
              role: 'assistant',
              content: fullText,
              aiProvider: process.env.AI_PROVIDER || 'mock',
              responseTimeMs: responseTime,
              language: location?.language,
            }).catch(console.error);
          }

          trackEvent({
            eventType: 'chat',
            eventName: 'message_sent',
            properties: {
              provider: process.env.AI_PROVIDER || 'mock',
              responseTime,
              messageCount: messages.length,
            },
            sessionId: session,
            country: location?.country,
            countryCode: location?.countryCode,
            language: location?.language,
          }).catch(console.error);
        } catch (err) {
          console.error('Stream error:', err);
          controller.error(err);
        }
      },
    });

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-cache',
      },
    });
  } catch (error) {
    console.error('Chat API error:', error);
    return errorResponse('Something went wrong. Please try again.', 500);
  }
}