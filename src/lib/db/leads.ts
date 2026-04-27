import { supabaseAdmin } from '@/lib/api/supabase';
import type { Lead } from '@/lib/api/supabase';

// ─── Create Lead ──────────────────────────────────────────────
export async function createLead(
  data: Partial<Lead>
): Promise<Lead | null> {
  const { data: lead, error } = await supabaseAdmin
    .from('leads')
    .insert({
      name: data.name || 'Unknown',
      email: data.email || '',
      phone: data.phone,
      company: data.company,
      country: data.country,
      country_code: data.country_code,
      city: data.city,
      currency: data.currency || 'USD',
      language: data.language || 'en',
      service_interest: data.service_interest || 'unknown',
      project_description: data.project_description,
      budget_range: data.budget_range,
      timeline: data.timeline,
      requirements: data.requirements || [],
      source: data.source || 'website',
      uploaded_files: data.uploaded_files || [],
      lead_score: calculateLeadScore(data),
      status: 'new',
      priority: determinePriority(data),
    })
    .select()
    .single();

  if (error) {
    console.error('Create lead error:', error);
    return null;
  }

  return lead;
}

// ─── Get All Leads ────────────────────────────────────────────
export async function getLeads(filters?: {
  status?: string;
  service?: string;
  country?: string;
  limit?: number;
  offset?: number;
}): Promise<{ leads: Lead[]; count: number }> {
  let query = supabaseAdmin
    .from('leads')
    .select('*', { count: 'exact' })
    .eq('is_archived', false)
    .order('created_at', { ascending: false });

  if (filters?.status) query = query.eq('status', filters.status);
  if (filters?.service)
    query = query.eq('service_interest', filters.service);
  if (filters?.country)
    query = query.eq('country_code', filters.country);
  if (filters?.limit) query = query.limit(filters.limit);
  if (filters?.offset) query = query.range(
    filters.offset,
    (filters.offset || 0) + (filters.limit || 20) - 1
  );

  const { data, error, count } = await query;

  if (error) {
    console.error('Get leads error:', error);
    return { leads: [], count: 0 };
  }

  return { leads: data || [], count: count || 0 };
}

// ─── Get Single Lead ──────────────────────────────────────────
export async function getLead(id: string): Promise<Lead | null> {
  const { data, error } = await supabaseAdmin
    .from('leads')
    .select('*')
    .eq('id', id)
    .single();

  if (error) return null;
  return data;
}

// ─── Update Lead ──────────────────────────────────────────────
export async function updateLead(
  id: string,
  updates: Partial<Lead>
): Promise<Lead | null> {
  const { data, error } = await supabaseAdmin
    .from('leads')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Update lead error:', error);
    return null;
  }

  return data;
}

// ─── Find lead by email ───────────────────────────────────────
export async function findLeadByEmail(
  email: string
): Promise<Lead | null> {
  const { data, error } = await supabaseAdmin
    .from('leads')
    .select('*')
    .eq('email', email.toLowerCase())
    .single();

  if (error) return null;
  return data;
}

// ─── Get Lead Stats ───────────────────────────────────────────
export async function getLeadStats() {
  const { data, error } = await supabaseAdmin
    .from('leads')
    .select('status, service_interest, country_code, lead_score')
    .eq('is_archived', false);

  if (error || !data) return null;

  const total = data.length;
  const byStatus = data.reduce(
    (acc, lead) => {
      acc[lead.status] = (acc[lead.status] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  const byService = data.reduce(
    (acc, lead) => {
      if (lead.service_interest) {
        acc[lead.service_interest] =
          (acc[lead.service_interest] || 0) + 1;
      }
      return acc;
    },
    {} as Record<string, number>
  );

  const avgScore =
    data.reduce((sum, l) => sum + (l.lead_score || 0), 0) / total;

  const topCountries = Object.entries(
    data.reduce(
      (acc, lead) => {
        if (lead.country_code) {
          acc[lead.country_code] = (acc[lead.country_code] || 0) + 1;
        }
        return acc;
      },
      {} as Record<string, number>
    )
  )
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  return {
    total,
    byStatus,
    byService,
    avgScore: Math.round(avgScore),
    topCountries,
    hotLeads: data.filter((l) => l.lead_score >= 80).length,
    warmLeads: data.filter(
      (l) => l.lead_score >= 50 && l.lead_score < 80
    ).length,
    coldLeads: data.filter((l) => l.lead_score < 50).length,
  };
}

// ─── Helper functions ─────────────────────────────────────────
function calculateLeadScore(data: Partial<Lead>): number {
  let score = 0;
  if (data.email) score += 20;
  if (data.phone) score += 10;
  if (data.company) score += 10;
  if (data.project_description && data.project_description.length > 20)
    score += 15;
  if (
    data.budget_range &&
    data.budget_range !== 'Not specified'
  )
    score += 15;
  if (
    data.timeline &&
    data.timeline !== 'Not specified'
  )
    score += 10;
  if (
    data.uploaded_files &&
    data.uploaded_files.length > 0
  )
    score += 10;
  if (
    data.service_interest &&
    data.service_interest !== 'unknown'
  )
    score += 10;
  return Math.min(score, 100);
}

function determinePriority(data: Partial<Lead>): string {
  const score = calculateLeadScore(data);
  if (score >= 80) return 'urgent';
  if (score >= 60) return 'high';
  if (score >= 40) return 'medium';
  return 'low';
}