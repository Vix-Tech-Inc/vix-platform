import { NextResponse } from 'next/server';
import { supabase, type Lead } from '@/lib/api/supabase';
import { handleNewLead } from '@/lib/email/send';

const dummyLead: Lead = {
  id: 'test-lead-id',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  name: 'Test User',
  email: process.env.EMAIL_TO || 'test@example.com',
  phone: '+254 700 000 000',
  company: 'Test Company Ltd',
  country: 'Kenya',
  country_code: 'KE',
  city: 'Nairobi',
  currency: 'KES',
  language: 'en',
  service_interest: 'software',
  project_description:
    'We need a custom ERP system for our manufacturing company with inventory management, HR module, and financial reporting.',
  budget_range: '$10,000 - $25,000',
  timeline: '3-6 months',
  requirements: ['Inventory management', 'HR module', 'Financial reporting'],
  lead_score: 85,
  status: 'new',
  priority: 'urgent',
  source: 'website',
  uploaded_files: [],
  is_archived: false,
  tags: [],
};

export async function GET() {
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json(
      { error: 'Not available in production' },
      { status: 403 }
    );
  }

  // Try to fetch the most recent real lead from the database
  const { data } = await supabase
    .from('leads')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  const lead: Lead = data ?? dummyLead;
  const isUsingDummy = !data;

  try {
    await handleNewLead(lead);

    const recipients =
      process.env.EMAIL_TO_LIST ||
      process.env.EMAIL_TO ||
      'not configured';

    return NextResponse.json({
      success: true,
      message: `Test emails dispatched to: ${recipients}`,
      leadScore: lead.lead_score,
      dataSource: isUsingDummy
        ? 'dummy — no leads in database yet'
        : `real lead: ${lead.name} (${lead.email})`,
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Email test failed', details: String(error) },
      { status: 500 }
    );
  }
}