import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createLead, findLeadByEmail } from '@/lib/db/leads';
import { trackEvent } from '@/lib/db/analytics';
import { handleNewLead } from '@/lib/email/send';
import type { Lead } from '@/lib/api/supabase';

const leadSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  phone: z.string().optional(),
  company: z.string().optional(),
  service: z.string().optional(),
  budget: z.string().optional(),
  message: z.string().optional(),
  country: z.string().optional(),
  countryCode: z.string().optional(),
  city: z.string().optional(),
  currency: z.string().optional(),
  language: z.string().optional(),
  source: z.string().optional(),
  requirements: z.array(z.string()).optional(),
  uploadedFiles: z
    .array(
      z.object({
        name: z.string(),
        url: z.string(),
        size: z.number(),
        type: z.string(),
        uploaded_at: z.string().optional(),
      })
    )
    .optional(),
});

type ServiceInterest = Lead['service_interest'];

export async function POST(request: NextRequest) {
  // TEMPORARY DEBUG — remove after fixing
  console.log('SUPABASE_URL:', process.env.NEXT_PUBLIC_SUPABASE_URL);
  console.log('SERVICE_KEY exists:', !!process.env.SUPABASE_SERVICE_ROLE_KEY);
  console.log('ANON_KEY exists:', !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  try {
    const body = await request.json();
    const parsed = leadSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid lead data', details: parsed.error.issues },
        { status: 400 }
      );
    }

    const data = parsed.data;

    // Return early if this email already exists
    const existing = await findLeadByEmail(data.email);
    if (existing) {
      return NextResponse.json({
        success: true,
        leadId: existing.id,
        isExisting: true,
        message: 'Lead already exists',
      });
    }

    // Persist the new lead
    const lead = await createLead({
      name: data.name,
      email: data.email.toLowerCase(),
      phone: data.phone,
      company: data.company,
      country: data.country,
      country_code: data.countryCode,
      city: data.city,
      currency: data.currency,
      language: data.language,
      service_interest: (data.service as ServiceInterest) ?? 'unknown',
      project_description: data.message,
      budget_range: data.budget,
      requirements: data.requirements,
      uploaded_files: data.uploadedFiles,
      source: data.source || 'website',
    });

    if (!lead) {
      return NextResponse.json(
        { error: 'Failed to create lead' },
        { status: 500 }
      );
    }

    // Fire emails + analytics without blocking the response
    handleNewLead(lead).catch(console.error);

    trackEvent({
      eventType: 'lead',
      eventName: 'lead_created',
      properties: {
        service: data.service,
        budget: data.budget,
        source: data.source,
        score: lead.lead_score,
      },
      leadId: lead.id,
      country: data.country,
      countryCode: data.countryCode,
      language: data.language,
    }).catch(console.error);

    return NextResponse.json({
      success: true,
      leadId: lead.id,
      leadScore: lead.lead_score,
      message: 'Lead created successfully',
    });
  } catch (error) {
    console.error('Lead creation error:', error);
    return NextResponse.json(
      { error: 'Failed to save your request. Please try again.' },
      { status: 500 }
    );
  }
}
