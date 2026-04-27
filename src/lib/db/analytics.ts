import { supabaseAdmin } from '@/lib/api/supabase';

// ─── Track event ──────────────────────────────────────────────
export async function trackEvent(event: {
  eventType: string;
  eventName: string;
  properties?: Record<string, any>;
  sessionId?: string;
  leadId?: string;
  country?: string;
  countryCode?: string;
  city?: string;
  language?: string;
}): Promise<void> {
  try {
    await supabaseAdmin.from('analytics_events').insert({
      event_type: event.eventType,
      event_name: event.eventName,
      properties: event.properties || {},
      session_id: event.sessionId,
      lead_id: event.leadId,
      country: event.country,
      country_code: event.countryCode,
      city: event.city,
      language: event.language,
    });
  } catch (error) {
    // Analytics errors should never break the app
    console.error('Analytics error:', error);
  }
}

// ─── Get analytics summary ────────────────────────────────────
export async function getAnalyticsSummary(days = 30) {
  const since = new Date();
  since.setDate(since.getDate() - days);

  const { data, error } = await supabaseAdmin
    .from('analytics_events')
    .select('event_type, event_name, country_code, created_at')
    .gte('created_at', since.toISOString())
    .order('created_at', { ascending: false });

  if (error || !data) return null;

  const pageViews = data.filter(
    (e) => e.event_type === 'page_view'
  ).length;
  const chatOpens = data.filter(
    (e) => e.event_name === 'chat_opened'
  ).length;
  const fileUploads = data.filter(
    (e) => e.event_name === 'file_uploaded'
  ).length;
  const contactForms = data.filter(
    (e) => e.event_name === 'contact_form_submitted'
  ).length;

  const byCountry = data.reduce(
    (acc, event) => {
      if (event.country_code) {
        acc[event.country_code] = (acc[event.country_code] || 0) + 1;
      }
      return acc;
    },
    {} as Record<string, number>
  );

  return {
    pageViews,
    chatOpens,
    fileUploads,
    contactForms,
    byCountry: Object.entries(byCountry)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10),
    period: days,
  };
}