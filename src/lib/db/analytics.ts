import { supabaseAdmin } from '@/lib/api/supabase';

// ─── Track event ──────────────────────────────────────────────
export async function trackEvent(event: {
  eventType: string;
  eventName: string;
  properties?: Record<string, unknown>;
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
        acc[event.country_code] =
          (acc[event.country_code] || 0) + 1;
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

// ─── Get leads over time (for chart) ─────────────────────────
export async function getLeadsOverTime(days = 30) {
  const since = new Date();
  since.setDate(since.getDate() - days);

  const { data, error } = await supabaseAdmin
    .from('leads')
    .select('created_at, service_interest, lead_score, status')
    .gte('created_at', since.toISOString())
    .order('created_at', { ascending: true });

  if (error || !data) return [];

  // Group by day
  const byDay: Record<string, {
      date: string;
      total: number;
      software: number;
      data: number;
      ai: number;
    }
  > = {};

  data.forEach((lead) => {
    const date = new Date(lead.created_at)
      .toISOString()
      .split('T')[0];
    if (!byDay[date]) {
      byDay[date] = {
        date,
        total: 0,
        software: 0,
        data: 0,
        ai: 0,
      };
    }
    byDay[date].total++;
    if (lead.service_interest === 'software')
      byDay[date].software++;
    if (lead.service_interest === 'data') byDay[date].data++;
    if (lead.service_interest === 'ai') byDay[date].ai++;
  });

  // Fill in missing days so chart has no gaps
  const result = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    result.push(
      byDay[dateStr] || {
        date: dateStr,
        total: 0,
        software: 0,
        data: 0,
        ai: 0,
      }
    );
  }

  return result;
}

// ─── Get conversation analytics ───────────────────────────────
export async function getConversationAnalytics(days = 30) {
  const since = new Date();
  since.setDate(since.getDate() - days);

  const { data, error } = await supabaseAdmin
    .from('conversations')
    .select(
      'created_at, message_count, ai_provider, language, country'
    )
    .gte('created_at', since.toISOString());

  if (error || !data) return null;

  const totalConversations = data.length;

  const avgMessages =
    totalConversations > 0
      ? Math.round(
          data.reduce(
            (sum, c) => sum + (c.message_count || 0),
            0
          ) / totalConversations
        )
      : 0;

  const byProvider = data.reduce(
    (acc, c) => {
      const p = c.ai_provider || 'mock';
      acc[p] = (acc[p] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  const byLanguage = data.reduce(
    (acc, c) => {
      const l = c.language || 'en';
      acc[l] = (acc[l] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  return {
    totalConversations,
    avgMessages,
    byProvider,
    byLanguage: Object.entries(byLanguage)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 8),
  };
}

// ─── Get revenue potential estimate ──────────────────────────
export async function getRevenuePotential() {
  const { data, error } = await supabaseAdmin
    .from('leads')
    .select(
      'status, service_interest, budget_range, lead_score'
    )
    .eq('is_archived', false)
    .in('status', [
      'new',
      'contacted',
      'qualified',
      'proposal',
      'negotiating',
    ]);

  if (error || !data) return null;

  // Map budget range strings to USD midpoint values
  const budgetMap: Record<string, number> = {
    'Under $2,000': 1500,
    '$2,000 - $5,000': 3500,
    '$5,000 - $10,000': 7500,
    '$10,000 - $25,000': 17500,
    '$25,000 - $50,000': 37500,
    '$50,000+': 75000,
  };

  // Stage probability weights for weighted pipeline
  const stageWeight: Record<string, number> = {
    negotiating: 0.8,
    proposal: 0.5,
    qualified: 0.3,
    contacted: 0.15,
    new: 0.05,
  };

  let pipeline = 0;
  let weighted = 0;

  data.forEach((lead) => {
    const budget = budgetMap[lead.budget_range || ''] || 5000;
    pipeline += budget;
    const weight = stageWeight[lead.status] || 0.05;
    weighted += budget * weight * (lead.lead_score / 100);
  });

  return {
    pipelineValue: Math.round(pipeline),
    weightedValue: Math.round(weighted),
    leadCount: data.length,
  };
}