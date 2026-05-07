import { NextResponse } from 'next/server';
import { getAnalyticsSummary } from '@/lib/db/analytics';

export async function GET() {
  try {
    const stats = await getAnalyticsSummary(30);
    return NextResponse.json({ success: true, stats });
  } catch (error) {
    console.error('Analytics stats error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    );
  }
}