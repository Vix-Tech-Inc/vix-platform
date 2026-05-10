import { Resend } from 'resend';
import {
  newLeadAdminEmail,
  leadConfirmationEmail,
  contactFormConfirmationEmail,
  hotLeadAlertEmail,
} from './templates';
import type { Lead } from '@/lib/api/supabase';

const resend = new Resend(process.env.RESEND_API_KEY);

// ─── Sender address ───────────────────────────────────────────
// Without a verified domain, use Resend's test address.
// Once your domain is verified, switch to: notifications@yourdomain.com
const FROM = process.env.EMAIL_FROM || 'onboarding@resend.dev';

// ─── Admin recipients ─────────────────────────────────────────
// All four addresses receive every admin notification simultaneously.
// Add or remove addresses here as your team grows.
const ADMIN_EMAILS: string[] = (
  process.env.EMAIL_TO_LIST ||
  process.env.EMAIL_TO ||
  'admin@vixtech.co.ke'
)
  .split(',')
  .map((e) => e.trim())
  .filter(Boolean);

// ─── Send new lead notification to all admins ─────────────────
export async function sendNewLeadNotification(lead: Lead): Promise<void> {
  try {
    const { subject, html } = newLeadAdminEmail(lead);

    await resend.emails.send({
      from: FROM,
      to: ADMIN_EMAILS,        // ← all four admins at once
      subject,
      html,
    });

    // Also fire a hot-lead alert if score is 80+
    if (lead.lead_score >= 80) {
      const hotAlert = hotLeadAlertEmail(lead);
      await resend.emails.send({
        from: FROM,
        to: ADMIN_EMAILS,      // ← same four admins
        subject: hotAlert.subject,
        html: hotAlert.html,
      });
    }

    console.log(
      `✅ Admin notification sent to [${ADMIN_EMAILS.join(', ')}] for lead: ${lead.name}`
    );
  } catch (error) {
    console.error('Failed to send admin notification:', error);
    // Do not throw — email failure must never break lead creation
  }
}

// ─── Send confirmation to the lead (client) ──────────────────
export async function sendLeadConfirmation(lead: Lead): Promise<void> {
  try {
    const { subject, html } = leadConfirmationEmail(lead);

    await resend.emails.send({
      from: FROM,
      to: lead.email,          // ← only the client's address
      subject,
      html,
    });

    console.log(`✅ Confirmation sent to: ${lead.email}`);
  } catch (error) {
    console.error('Failed to send lead confirmation:', error);
  }
}

// ─── Send contact-form confirmation ──────────────────────────
export async function sendContactFormConfirmation(data: {
  name: string;
  email: string;
  message: string;
  service?: string;
}): Promise<void> {
  try {
    const { subject, html } = contactFormConfirmationEmail(data);

    await resend.emails.send({
      from: FROM,
      to: data.email,          // ← only the submitter
      subject,
      html,
    });

    console.log(`✅ Contact form confirmation sent to: ${data.email}`);
  } catch (error) {
    console.error('Failed to send contact form confirmation:', error);
  }
}

// ─── Orchestrate both emails for a new lead ───────────────────
export async function handleNewLead(lead: Lead): Promise<void> {
  await Promise.allSettled([
    sendNewLeadNotification(lead),
    sendLeadConfirmation(lead),
  ]);
}