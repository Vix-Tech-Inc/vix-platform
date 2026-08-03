import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { trackEvent } from '@/lib/db/analytics';

const schema = z.object({
  eventType: z.string(),
  eventName: z.string(),
  properties: z.record(z.string(), z.any()).optional(),
  sessionId: z.string().optional(),
  leadId: z.string().optional(),
  country: z.string().optional(),
  countryCode: z.string().optional(),
  city: z.string().optional(),
  language: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid event data' },
        { status: 400 }
      );
    }

    await trackEvent(parsed.data);

    return NextResponse.json({ success: true });
  } catch (error) {
    // Analytics should never throw to client
    return NextResponse.json({ success: false });
  }
}