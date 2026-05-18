import { NextResponse } from 'next/server';
import { getLeadStats } from '@/lib/db/leads';

export async function GET() {
  try {
    const stats = await getLeadStats();

    // TEMP: log to terminal
    console.log('getLeadStats result:', JSON.stringify(stats));

    if (!stats) {
      return NextResponse.json(
        { error: 'No stats returned from database', stats: null },
        { status: 500 }
      );
    }

    return NextResponse.json({ stats });
  } catch (error) {
    console.error('Lead stats error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch lead stats', details: String(error) },
      { status: 500 }
    );
  }
}