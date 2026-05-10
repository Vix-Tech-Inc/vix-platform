import { NextRequest, NextResponse } from 'next/server';
import { getLeads } from '@/lib/db/leads';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const filters = {
      status: searchParams.get('status') || undefined,
      service: searchParams.get('service') || undefined,
      country: searchParams.get('country') || undefined,
      limit: parseInt(searchParams.get('limit') || '20'),
      offset: parseInt(searchParams.get('offset') || '0'),
    };

    const { leads, count } = await getLeads(filters);

    return NextResponse.json({
      success: true,
      leads,
      count,
    });

  } catch (error) {
    console.error('Admin leads API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch leads' },
      { status: 500 }
    );
  }
}