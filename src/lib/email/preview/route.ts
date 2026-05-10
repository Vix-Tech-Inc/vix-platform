import { NextRequest, NextResponse } from 'next/server';
import { supabase, type Lead } from '@/lib/api/supabase';
import {
  newLeadAdminEmail,
  leadConfirmationEmail,
  hotLeadAlertEmail,
} from '@/lib/email/templates';

const dummyLead: Lead = {
  id: 'preview-id',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  name: 'Sarah Wanjiku',
  email: 'sarah@techstartup.co.ke',
  phone: '+254 712 345 678',
  company: 'TechStartup Kenya',
  country: 'Kenya',
  country_code: 'KE',
  city: 'Nairobi',
  currency: 'KES',
  language: 'en',
  service_interest: 'software',
  project_description:
    'We need a B2B SaaS platform for managing agricultural supply chains across East Africa.',
  budget_range: '$20,000 - $50,000',
  timeline: '6 months',
  lead_score: 92,
  status: 'new',
  priority: 'high',
  source: 'website',
  uploaded_files: [],
  is_archived: false,
  tags: [],
};

export async function GET(request: NextRequest) {
  if (process.env.NODE_ENV === 'production') {
    return new NextResponse('Not available', { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type') || 'admin';
  const leadId = searchParams.get('leadId');

  // Try to fetch a real lead from the database
  const query = supabase
    .from('leads')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(1);

  if (leadId) {
    query.eq('id', leadId);
  }

  const { data } = await query.maybeSingle();

  // Use real data if available, fall back to dummy
  const lead: Lead = data ?? dummyLead;
  const isUsingDummy = !data;

  let html = '';

  if (type === 'admin') {
    html = newLeadAdminEmail(lead).html;
  } else if (type === 'client') {
    html = leadConfirmationEmail(lead).html;
  } else if (type === 'hot') {
    html = hotLeadAlertEmail(lead).html;
  } else {
    return NextResponse.json(
      { error: 'Unknown type. Use ?type=admin | client | hot' },
      { status: 400 }
    );
  }

  // Inject a small banner so you know which data source is being used
  const banner = isUsingDummy
    ? `<div style="background:#f59e0b;color:#000;text-align:center;padding:8px;font-size:12px;font-weight:600;font-family:monospace;">
        ⚠️ PREVIEW — using dummy data (no leads in database yet)
       </div>`
    : `<div style="background:#10b981;color:#000;text-align:center;padding:8px;font-size:12px;font-weight:600;font-family:monospace;">
        ✅ PREVIEW — using real lead: ${lead.name} (${lead.email})
       </div>`;

  return new NextResponse(banner + html, {
    headers: { 'Content-Type': 'text/html' },
  });
}