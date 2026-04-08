import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { chat } from '@/lib/api/ai-provider';

const researchSchema = z.object({
  country: z.string(),
  city: z.string().optional(),
  industry: z.string().optional(),
  serviceType: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = researchSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid request' },
        { status: 400 }
      );
    }

    const { country, city, industry, serviceType } = parsed.data;

    const prompt = `You are a market research expert. Provide a brief market analysis for VIX Technologies operating in ${country}${city ? `, ${city}` : ''}.

Focus on:
1. Tech ecosystem overview
2. Demand for ${serviceType || 'software/data/AI services'}
3. Key industries needing digital transformation
4. Competitive landscape (2-3 sentences)
5. Average technology budgets for SMEs
6. Growth opportunities

${industry ? `Specific industry focus: ${industry}` : ''}

Keep it concise — 3-4 sentences total. Be specific to ${country}.`;

    const response = await chat([
      { role: 'user', content: prompt },
    ]);

    return NextResponse.json({
      success: true,
      research: response.text,
      country,
      city,
    });

  } catch (error) {
    console.error('Research error:', error);
    return NextResponse.json(
      { error: 'Research failed' },
      { status: 500 }
    );
  }
}