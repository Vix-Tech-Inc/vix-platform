// ─── Email Templates ──────────────────────────────────────────
// Beautiful HTML emails for Vix Technologies

const BRAND_COLOR = '#0066FF';
const DARK_BG = '#0a0a0f';
const CARD_BG = '#111827';
const TEXT_COLOR = '#f5f2ec';
const MUTED_COLOR = '#9ca3af';

// ─── Base layout ─────────────────────────────────────────────
function baseLayout(content: string, previewText: string): string {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const logoUrl = `${siteUrl}/images/logos/Vix-Logo-White-Circular.png`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="x-apple-disable-message-reformatting">
  <title>Vix Technologies</title>
  <!--[if mso]>
  <noscript>
    <xml>
      <o:OfficeDocumentSettings>
        <o:PixelsPerInch>96</o:PixelsPerInch>
      </o:OfficeDocumentSettings>
    </xml>
  </noscript>
  <![endif]-->
  <style>
    body { margin: 0; padding: 0; background-color: ${DARK_BG}; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    * { box-sizing: border-box; }
    a { color: ${BRAND_COLOR}; }
    .email-wrapper { width: 100%; background-color: ${DARK_BG}; padding: 40px 20px; }
    .email-container { max-width: 600px; margin: 0 auto; }
    .header { text-align: center; margin-bottom: 32px; }
    .card { background: ${CARD_BG}; border: 1px solid #1f2937; border-radius: 16px; padding: 32px; margin-bottom: 16px; }
    .badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: 600; letter-spacing: 1px; text-transform: uppercase; margin-bottom: 20px; }
    .badge-blue { background: rgba(0,102,255,0.15); color: ${BRAND_COLOR}; border: 1px solid rgba(0,102,255,0.3); }
    .badge-green { background: rgba(16,185,129,0.15); color: #10b981; border: 1px solid rgba(16,185,129,0.3); }
    .badge-red { background: rgba(239,68,68,0.15); color: #ef4444; border: 1px solid rgba(239,68,68,0.3); }
    h1 { color: ${TEXT_COLOR}; font-size: 26px; font-weight: 800; margin: 0 0 12px 0; line-height: 1.3; }
    h2 { color: ${TEXT_COLOR}; font-size: 20px; font-weight: 700; margin: 0 0 16px 0; }
    p { color: ${MUTED_COLOR}; font-size: 15px; line-height: 1.6; margin: 0 0 16px 0; }
    .highlight { color: ${TEXT_COLOR}; }
    .divider { border: none; border-top: 1px solid #1f2937; margin: 24px 0; }
    .field-row { margin-bottom: 16px; }
    .field-label { color: ${MUTED_COLOR}; font-size: 11px; font-weight: 600; letter-spacing: 1px; text-transform: uppercase; margin-bottom: 4px; }
    .field-value { color: ${TEXT_COLOR}; font-size: 15px; font-weight: 500; }
    .score-badge { display: inline-block; padding: 6px 16px; border-radius: 8px; font-size: 22px; font-weight: 900; }
    .score-hot { background: rgba(239,68,68,0.15); color: #ef4444; border: 1px solid rgba(239,68,68,0.3); }
    .score-warm { background: rgba(245,158,11,0.15); color: #f59e0b; border: 1px solid rgba(245,158,11,0.3); }
    .score-cold { background: rgba(59,130,246,0.15); color: #3b82f6; border: 1px solid rgba(59,130,246,0.3); }
    .btn { display: inline-block; padding: 14px 28px; background: ${BRAND_COLOR}; color: white !important; text-decoration: none; border-radius: 10px; font-weight: 700; font-size: 14px; letter-spacing: 0.5px; }
    .btn-outline { background: transparent; border: 1px solid #374151; color: ${TEXT_COLOR} !important; }
    .footer { text-align: center; padding: 24px 0; }
    .footer p { color: #4b5563; font-size: 12px; }
    .grid-2 { display: flex; gap: 16px; }
    .grid-2 > * { flex: 1; }
    .tag { display: inline-block; padding: 3px 10px; background: rgba(0,102,255,0.1); border: 1px solid rgba(0,102,255,0.2); border-radius: 6px; color: ${BRAND_COLOR}; font-size: 12px; margin: 2px; }
    @media (max-width: 600px) {
      .email-wrapper { padding: 20px 12px; }
      .card { padding: 24px 20px; }
      h1 { font-size: 22px; }
      .grid-2 { flex-direction: column; }
    }
  </style>
</head>
<body>
  <div style="display:none;max-height:0;overflow:hidden;">${previewText}</div>
  <div class="email-wrapper">
    <div class="email-container">

      <!-- Header -->
      <div class="header">
        <a href="${siteUrl}" style="display:inline-flex;align-items:center;gap:12px;text-decoration:none;">
          <img
            src="${logoUrl}"
            alt="Vix Technologies"
            width="44"
            height="44"
            style="border-radius:50%;border:2px solid white;display:block;"
          />
          <div style="text-align:left;">
            <div style="color:#ffffff;font-weight:700;font-size:18px;line-height:1;">Vix Technologies</div>
            <div style="color:#9ca3af;font-size:11px;line-height:1;margin-top:3px;">Incorporation</div>
          </div>
        </a>
      </div>

      ${content}

      <!-- Footer -->
      <div class="footer">
        <p>Vix Technologies Incorporation · Nairobi, Kenya</p>
        <p>This is an automated notification from your platform.</p>
        <p style="color:#374151;">© ${new Date().getFullYear()} Vix Technologies. All rights reserved.</p>
      </div>

    </div>
  </div>
</body>
</html>`;
}

// ─── New Lead Alert (to admins) ───────────────────────────────
export function newLeadAdminEmail(lead: {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  country?: string;
  service_interest?: string;
  project_description?: string;
  budget_range?: string;
  timeline?: string;
  lead_score: number;
  source?: string;
  created_at: string;
}): { subject: string; html: string } {
  const scoreClass =
    lead.lead_score >= 80
      ? 'score-hot'
      : lead.lead_score >= 50
      ? 'score-warm'
      : 'score-cold';

  const scoreEmoji =
    lead.lead_score >= 80 ? '🔥' : lead.lead_score >= 50 ? '🌡️' : '❄️';

  const serviceMap: Record<string, string> = {
    software: '💻 Software Development',
    data: '📊 Data Intelligence',
    ai: '🤖 AI & Machine Learning',
    multiple: '⚡ Multiple Services',
    unknown: '❓ Not specified',
  };

  const adminUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/admin/leads`;

  const content = `
    <div class="card">
      <span class="badge badge-red">🚨 New Lead Alert</span>
      <h1>New Lead: ${lead.name}</h1>
      <p>A new lead has just been captured on your platform. Review and take action.</p>

      <!-- Score -->
      <div style="text-align:center; padding: 20px 0; border-top: 1px solid #1f2937; border-bottom: 1px solid #1f2937; margin: 20px 0;">
        <p style="margin:0 0 8px 0; font-size:12px; text-transform:uppercase; letter-spacing:1px; color:${MUTED_COLOR};">Lead Score</p>
        <span class="score-badge ${scoreClass}">${scoreEmoji} ${lead.lead_score}/100</span>
        <p style="margin:8px 0 0 0; font-size:12px; color:#6b7280;">
          ${
            lead.lead_score >= 80
              ? 'Hot lead — contact immediately'
              : lead.lead_score >= 50
              ? 'Warm lead — follow up within 24 hours'
              : 'Cold lead — add to nurture sequence'
          }
        </p>
      </div>

      <!-- Contact Details -->
      <h2 style="margin-top:24px;">Contact Details</h2>
      <div class="grid-2">
        <div class="field-row">
          <div class="field-label">Full Name</div>
          <div class="field-value">${lead.name}</div>
        </div>
        <div class="field-row">
          <div class="field-label">Email</div>
          <div class="field-value"><a href="mailto:${lead.email}">${lead.email}</a></div>
        </div>
      </div>
      <div class="grid-2">
        <div class="field-row">
          <div class="field-label">Phone</div>
          <div class="field-value">${lead.phone || 'Not provided'}</div>
        </div>
        <div class="field-row">
          <div class="field-label">Company</div>
          <div class="field-value">${lead.company || 'Not provided'}</div>
        </div>
      </div>
      <div class="grid-2">
        <div class="field-row">
          <div class="field-label">Country</div>
          <div class="field-value">${lead.country || 'Unknown'}</div>
        </div>
        <div class="field-row">
          <div class="field-label">Source</div>
          <div class="field-value">${lead.source || 'Website'}</div>
        </div>
      </div>

      <hr class="divider">

      <!-- Project Details -->
      <h2>Project Details</h2>
      <div class="field-row">
        <div class="field-label">Service Interest</div>
        <div class="field-value">${serviceMap[lead.service_interest || 'unknown']}</div>
      </div>
      ${
        lead.project_description
          ? `
      <div class="field-row">
        <div class="field-label">Project Description</div>
        <div class="field-value" style="line-height:1.6;">${lead.project_description}</div>
      </div>`
          : ''
      }
      <div class="grid-2">
        <div class="field-row">
          <div class="field-label">Budget Range</div>
          <div class="field-value">${lead.budget_range || 'Not specified'}</div>
        </div>
        <div class="field-row">
          <div class="field-label">Timeline</div>
          <div class="field-value">${lead.timeline || 'Not specified'}</div>
        </div>
      </div>

      <hr class="divider">

      <!-- CTA -->
      <div style="text-align:center; padding-top: 8px;">
        <a href="${adminUrl}" class="btn" style="margin-right:12px;">View in Admin Dashboard</a>
        <a href="mailto:${lead.email}" class="btn btn-outline">Reply to Lead</a>
      </div>
    </div>`;

  return {
    subject: `🔥 New Lead: ${lead.name} (Score: ${lead.lead_score}/100)`,
    html: baseLayout(
      content,
      `New lead from ${lead.name} with a score of ${lead.lead_score}/100. Service: ${lead.service_interest}.`
    ),
  };
}

// ─── Lead Confirmation (to client) ───────────────────────────
export function leadConfirmationEmail(lead: {
  name: string;
  email: string;
  service_interest?: string;
  country?: string;
}): { subject: string; html: string } {
  const serviceMap: Record<string, string> = {
    software: 'Software Development & Consulting',
    data: 'Data Intelligence & Analytics',
    ai: 'AI & Machine Learning Solutions',
    multiple: 'Multiple Services',
    unknown: 'Technology Services',
  };

  const serviceName = serviceMap[lead.service_interest || 'unknown'];
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  const firstName = lead.name.split(' ')[0];

  const content = `
    <div class="card">
      <span class="badge badge-green">✓ We've Got Your Message</span>
      <h1>Thanks for reaching out, ${firstName}!</h1>
      <p class="highlight">
        We've received your inquiry and our team will be in touch with you shortly.
      </p>
      <p>
        You're interested in: <strong style="color:${BRAND_COLOR};">${serviceName}</strong>
      </p>

      <hr class="divider">

      <h2>What Happens Next?</h2>
      <div>
        ${[
          ['📋', 'Review', 'Our team will review your requirements carefully'],
          ['📞', 'Contact', "We'll reach out within 24 hours to schedule a discovery call"],
          ['💡', 'Proposal', "After understanding your needs, we'll prepare a custom proposal"],
          ['🚀', 'Build', 'Once aligned, we kick off your project with a dedicated team'],
        ]
          .map(
            ([icon, step, desc], i) => `
          <div style="display:flex;align-items:flex-start;gap:16px;padding:16px 0;${i > 0 ? 'border-top:1px solid #1f2937;' : ''}">
            <div style="width:40px;height:40px;background:rgba(0,102,255,0.1);border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0;">${icon}</div>
            <div>
              <div style="color:#f5f2ec;font-weight:600;margin-bottom:4px;">${step}</div>
              <div style="color:#9ca3af;font-size:14px;">${desc}</div>
            </div>
          </div>`
          )
          .join('')}
      </div>

      <hr class="divider">

      <div style="background:rgba(0,102,255,0.05);border:1px solid rgba(0,102,255,0.15);border-radius:12px;padding:20px;margin-bottom:24px;">
        <p style="margin:0;color:#9ca3af;font-size:14px;">
          📍 <strong style="color:#f5f2ec;">Vix Technologies</strong> is a technology holding company based in Nairobi, Kenya.
          We serve clients across East Africa and globally, delivering world-class software, data, and AI solutions.
        </p>
      </div>

      <div style="text-align:center;">
        <a href="${siteUrl}" class="btn">Explore Our Services</a>
      </div>
    </div>

    <div class="card" style="background:transparent;border-color:#1f2937;">
      <p style="text-align:center;font-size:13px;margin:0;">
        Questions? Reply to this email or reach us at
        <a href="mailto:info@vixtech.co.ke">info@vixtech.co.ke</a>
      </p>
    </div>`;

  return {
    subject: `✅ We received your inquiry — Vix Technologies`,
    html: baseLayout(
      content,
      `Thanks ${firstName}! We've received your inquiry about ${serviceName} and will be in touch within 24 hours.`
    ),
  };
}

// ─── Contact Form Confirmation ────────────────────────────────
export function contactFormConfirmationEmail(data: {
  name: string;
  email: string;
  message: string;
  service?: string;
}): { subject: string; html: string } {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  const firstName = data.name.split(' ')[0];

  const content = `
    <div class="card">
      <span class="badge badge-green">✓ Message Received</span>
      <h1>Hello ${firstName}, we'll be in touch!</h1>
      <p>
        Thank you for contacting Vix Technologies. We've received your message
        and one of our team members will get back to you within <strong style="color:#f5f2ec;">24 hours</strong>.
      </p>

      <hr class="divider">

      <h2>Your Message</h2>
      <div style="background:#0a0a0f;border:1px solid #1f2937;border-radius:10px;padding:16px;margin-bottom:20px;">
        <p style="margin:0;color:#d1d5db;font-style:italic;line-height:1.6;">"${data.message}"</p>
      </div>

      ${
        data.service
          ? `
      <div class="field-row">
        <div class="field-label">Service Interest</div>
        <div class="field-value">${data.service}</div>
      </div>`
          : ''
      }

      <hr class="divider">

      <div style="text-align:center;">
        <a href="${siteUrl}/solutions" class="btn">Explore Our Solutions</a>
      </div>
    </div>`;

  return {
    subject: `We received your message — Vix Technologies`,
    html: baseLayout(
      content,
      `Hi ${firstName}, we've received your message and will respond within 24 hours.`
    ),
  };
}

// ─── Hot Lead Alert ───────────────────────────────────────────
export function hotLeadAlertEmail(lead: {
  name: string;
  email: string;
  company?: string;
  service_interest?: string;
  lead_score: number;
  budget_range?: string;
}): { subject: string; html: string } {
  const adminUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/admin/leads`;

  const content = `
    <div class="card" style="border-color:rgba(239,68,68,0.3);">
      <span class="badge badge-red">🔥 HOT LEAD — URGENT</span>
      <h1>High-Value Lead Detected!</h1>
      <p>
        A lead with a score of <strong style="color:#ef4444;">${lead.lead_score}/100</strong> just came in.
        This prospect matches your ideal customer profile — act fast!
      </p>

      <div style="background:rgba(239,68,68,0.05);border:1px solid rgba(239,68,68,0.2);border-radius:12px;padding:20px;margin:20px 0;">
        <div class="grid-2">
          <div>
            <div class="field-label">Name</div>
            <div class="field-value" style="font-size:18px;font-weight:700;">${lead.name}</div>
          </div>
          <div>
            <div class="field-label">Score</div>
            <div class="field-value" style="font-size:18px;font-weight:700;color:#ef4444;">🔥 ${lead.lead_score}/100</div>
          </div>
        </div>
        <div class="grid-2" style="margin-top:12px;">
          <div>
            <div class="field-label">Email</div>
            <div class="field-value"><a href="mailto:${lead.email}">${lead.email}</a></div>
          </div>
          <div>
            <div class="field-label">Company</div>
            <div class="field-value">${lead.company || 'Not provided'}</div>
          </div>
        </div>
        <div class="grid-2" style="margin-top:12px;">
          <div>
            <div class="field-label">Service</div>
            <div class="field-value">${lead.service_interest || 'Unknown'}</div>
          </div>
          <div>
            <div class="field-label">Budget</div>
            <div class="field-value">${lead.budget_range || 'Not specified'}</div>
          </div>
        </div>
      </div>

      <div style="text-align:center;">
        <a href="${adminUrl}" class="btn" style="background:#ef4444;">View Lead Now →</a>
      </div>
    </div>`;

  return {
    subject: `🔥 HOT LEAD (${lead.lead_score}/100): ${lead.name} — ${lead.company || lead.email}`,
    html: baseLayout(
      content,
      `Hot lead alert! ${lead.name} scored ${lead.lead_score}/100. Contact immediately.`
    ),
  };
}