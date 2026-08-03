import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { chat, buildLocationAwarePrompt } from '@/lib/api/ai-provider';
import { getOrCreateConversation, saveMessage,} from '@/lib/db/conversations';
import { trackEvent } from '@/lib/db/analytics';
import { v4 as uuidv4 } from 'uuid';

// ─── Request validation ───────────────────────────────────────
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

// ─── Rate limiting (simple in-memory) ────────────────────────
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

// ─── POST /api/chat ───────────────────────────────────────────
export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const ip = request.headers.get('x-forwarded-for') || 'unknown';
    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { error: 'Too many requests. Please wait a moment.' },
        { status: 429 }
      );
    }

    // Parse and validate request
    const body = await request.json();
    const parsed = chatSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid request format.' },
        { status: 400 }
      );
    }

    const { messages, location, sessionId } = parsed.data;
    const session = sessionId || uuidv4();
    const startTime = Date.now();

     // Get or create conversation in DB
    const conversation = await getOrCreateConversation(session, {
      language: location?.language,
      country: location?.country,
      currency: location?.currency,
    });

    // Build location-aware response
    const response = await chat(messages, {
      systemPromptOverride: buildLocationAwarePrompt(
        location?.country,
        location?.currency,
        location?.language
      ),
    });

    // Get AI response
    // const response = await chat(messages);

    const responseTime = Date.now() - startTime;

    // Save messages to DB (non-blocking)
    if (conversation) {
      const lastUserMessage = messages[messages.length - 1];
      if (lastUserMessage?.role === 'user') {
        saveMessage(conversation.id, {
          role: 'user',
          content: lastUserMessage.content,
          language: location?.language,
        }).catch(console.error);
      }

      saveMessage(conversation.id, {
        role: 'assistant',
        content: response.text,
        aiProvider: response.provider,
        responseTimeMs: responseTime,
        language: location?.language,
      }).catch(console.error);
    }

    // Track analytics (non-blocking)
    trackEvent({
      eventType: 'chat',
      eventName: 'message_sent',
      properties: {
        provider: response.provider,
        responseTime,
        messageCount: messages.length,
      },
      sessionId: session,
      country: location?.country,
      countryCode: location?.countryCode,
      language: location?.language,
    }).catch(console.error);

    return NextResponse.json({
      success: true,
      message: response.text,
      provider: response.provider,
      sessionId: session,
    });

  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { error: 'Something went wrong. Please try again.' },
      { status: 500 }
    );
  }
}