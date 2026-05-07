import { NextResponse } from 'next/server';
import { getLeadStats } from '@/lib/db/leads';

export async function GET() {
  try {
    const stats = await getLeadStats();
    return NextResponse.json({ success: true, stats });
  } catch (error) {
    console.error('Lead stats error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch stats' },
      { status: 500 }
    );
  }
}