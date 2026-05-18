import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/api/supabase';

export async function GET() {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const since = thirtyDaysAgo.toISOString();

    const { data, error } = await supabaseAdmin
      .from('analytics_events')
      .select('event_name')
      .gte('created_at', since);

    if (error) throw error;

    const events = data || [];

    const stats = {
      pageViews: events.filter((e) => e.event_name === 'page_view').length,
      chatOpens: events.filter((e) => e.event_name === 'voice_widget_opened' || e.event_name === 'chat_opened').length,
      fileUploads: events.filter((e) => e.event_name === 'voice_file_uploaded' || e.event_name === 'file_uploaded').length,
      contactForms: events.filter((e) => e.event_name === 'lead_created').length,
      period: 30,
    };

    return NextResponse.json({ stats });
  } catch (error) {
    console.error('Analytics stats error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics stats' },
      { status: 500 }
    );
  }
}