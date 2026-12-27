// ─────────────────────────────────────────────────────────────
// What Amica and Nex know about Vix. Edit this file, not the prompts.
// Whatever is written here, the agents will repeat to visitors as fact.
// Items marked CONFIRM came from internal planning documents: check them before launch.
// ─────────────────────────────────────────────────────────────

// CONFIRM: is this mailbox real and monitored? (.env.local lists info@ and admin@, not hello@)
export const CONTACT = {
  email: 'philemon.victorodera@gmail.com',
  phone: '+254741103341',
  location: 'Nairobi, Kenya',
  replyTime: 'within 24 hours',
};

// Always included in both agents' prompts. Kept compact (free-tier token limits).
// CONFIRM: founding year, "free discovery call of about 30 minutes", every price and timeline below
export const CORE_KNOWLEDGE = `## About Vix Technologies
Vix Technologies Incorporation is a technology company in Nairobi, Kenya, founded in 2026. It builds software, data and AI solutions for startups, SMEs, NGOs and professional-services firms in East Africa and beyond.

Three service lines:
1. Software Development & Consulting: custom web apps, mobile apps, APIs and integrations, MVPs for startups, technical consulting
2. Data Analytics & Big Data: data strategy, data warehouses, ETL pipelines, BI dashboards, predictive analytics
3. AI & Machine Learning: LLM integration and chatbots, custom ML models, computer vision, intelligent automation

Indicative prices in USD (never a quote: the team confirms an exact written quote after a discovery call):
- Websites, small business apps, small integrations: $2,000 to $5,000, about 2 to 4 weeks
- Custom web apps, single-platform mobile apps (Android or iOS), API and integration work: $5,000 to $15,000, about 1 to 3 months
- Complex web apps, multi-platform mobile apps, enterprise integrations: $15,000 to $50,000, about 3 to 6 months
- Complete enterprise systems: $50,000 and up, 6 months or more
- Data analytics: $5,000 to $25,000 setup, then $2,000 to $10,000 per month
- AI and ML: pilots about $10,000 to $30,000; full builds about $30,000 to $150,000 and above
Which size a project falls into depends on its scope, which the discovery call settles.

Contact: ${CONTACT.email}, ${CONTACT.location}, replies ${CONTACT.replyTime}. New projects start with a free discovery call of about 30 minutes.`;

type KnowledgeSection = { id: string; pattern: RegExp; text: string };

// Attached only when the visitor's recent messages match the pattern
const SECTIONS: KnowledgeSection[] = [
  {
    id: 'agents',
    pattern:
      /\b(amica|nex|assistants?|bots?|robots?|real person|human|who are you|who am i (?:talking|chatting|speaking)|your team)\b/,
    text: `## Amica and Nex
Amica (Marketing Strategist) and Nex (IT Technical Operations Specialist) are Vix's two AI assistants on this website. Each has a separate chat, like two contacts in a messaging app. Amica is the first point of contact for questions about Vix, services, pricing, payments and next steps. Nex handles technical depth: architecture, stack, infrastructure, integrations, data pipelines and AI systems. A visitor can ask to be connected with Nex at any time (for example by typing "connect me with Nex" or tapping the "Talk to Nex" button), and can return to Amica with the back arrow at the top left of the chat. Neither assistant can sign contracts, take payments or promise prices and dates: the Vix team confirms those at ${CONTACT.email}.`,
  },
  {
    id: 'company',
    pattern:
      /\b(about vix|who is vix|vix technologies|company|where|location|office|nairobi|kenya|based|clients?|portfolio|case stud\w*|references?|experience|founded|contact|email|phone|reach)\b/,
    text: `## Company and contact
Vix is based in ${CONTACT.location} and works with clients across East Africa and globally, mostly startups, SMEs, NGOs and professional-services firms. Contact: ${CONTACT.email} (replies ${CONTACT.replyTime}) or the contact form on the website. No phone number or public client list is available to share in chat. Never share any other email address.`,
  },
  {
    id: 'software',
    pattern:
      /\b(software|web\s?apps?|websites?|web application|mobile|android|ios|apps?|applications?|apis?|integrations?|mvp|portal|e-?comm?erce|full\s?stack|custom|consult\w*|build|develop\w*|tovuti|programu|mfumo)\b/,
    text: `## Software Development & Consulting
What Vix builds: custom web applications (business systems, portals, dashboards), mobile apps for Android and iOS, APIs and system integrations, MVPs for startups, and technical consulting. Ongoing support and development retainers are available from about $1,500 per month.
Size guide: small projects are simple websites (5 to 10 pages), basic business apps and small integrations; medium projects are custom web apps, single-platform mobile apps, API work and system integrations; large projects are complex web apps, multi-platform mobile apps and enterprise integrations. The price and time ranges for each size are in the core reference. Which size a given project is (an online store, say) depends on its scope, which the discovery call settles.`,
  },
  {
    id: 'data',
    pattern:
      /\b(data|analytics?|big data|dashboards?|bi|etl|warehouse|bigquery|snowflake|power bi|tableau|metabase|reports?|reporting|predictive|insights?|takwimu)\b/,
    text: `## Data Analytics & Big Data
Services: data strategy consulting, data warehouse setup (BigQuery, Snowflake), ETL pipelines, real-time BI dashboards (Power BI, Tableau, Metabase), predictive analytics, and data cleaning and quality work. Indicative prices are in the core reference.
Best fit: organisations that already run systems producing data (sales, finance, operations) and want decisions based on it.`,
  },
  {
    id: 'ai',
    pattern:
      /\b(ai|artificial intelligence|machine learning|ml|llm|chatbots?|gpt|claude|automation|computer vision|nlp|models?|agents?|rag)\b/,
    text: `## AI & Machine Learning
Services: AI strategy and advice, LLM integration (chatbots and assistants that answer from a company's own documents), custom ML models (prediction, classification, recommendations), computer vision, natural-language processing, intelligent automation and AI agent systems. Ongoing monitoring is quoted monthly. Indicative prices are in the core reference.
A pilot or proof of concept is the usual first step, to prove value before a larger build.`,
  },
  // CONFIRM: 50/50 terms, accepted payment methods, USD/KES quoting
  {
    id: 'pricing',
    pattern:
      /\b(prices?|pricing|costs?|how much|budget|quotes?|quotation|estimates?|afford\w*|cheap\w*|expensive|pay|payments?|invoices?|deposit|installments?|m-?pesa|bank|cards?|visa|currency|kes|usd|shillings?|vat|tax\w*|refunds?|discounts?|retainers?|bei|gharama|bajeti|malipo|kulipa|nukuu)\b/,
    text: `## Pricing and payments
- Every project is quoted in writing after a discovery conversation. The ranges in the core reference are indicative, not a quote.
- Quotes can be written in US dollars or Kenyan shillings (KES), and the exact local amount, including taxes such as VAT, is shown in the written quote. Never convert prices or state an exchange rate yourself.
- Standard payment terms: 50% deposit before work starts and 50% on delivery and approval. Larger projects are split into milestones.
- Accepted payment methods: M-Pesa, bank transfer, and card payments for international clients.
- Retainers for ongoing support are billed monthly in advance.
- Neither assistant can take payments or confirm a final price. The Vix team issues the quote and the invoice.`,
  },
  {
    id: 'process',
    pattern:
      /\b(process|steps?|get started|begin|discovery|consultation|calls?|meetings?|book\w*|schedule|appointments?|how long|timeline|weeks?|months?|deadlines?|turnaround|support|maintenance|handover|contracts?|agile|sprints?|mkutano|wiki|miezi)\b/,
    text: `## How a project works
1. Discovery call (free, about 30 minutes): the visitor explains the problem, goals, rough budget and timing.
2. Requirements: Vix clarifies the scope.
3. Proposal: scope, timeline and price in writing.
4. Contract and deposit.
5. Kickoff, then delivery in 2-week sprints with regular demos and weekly updates.
6. Testing, delivery and handover.
7. Post-launch support, then an optional ongoing retainer.
To start: email ${CONTACT.email} or use the contact form on the website. The assistants cannot see calendars or book slots themselves. Who from the Vix team joins a call is confirmed by the team when the call is scheduled: never name roles or people.`,
  },
  {
    id: 'stack',
    pattern:
      /\b(stack|technolog\w*|framework\w*|languages?|react|next\.?js|node\w*|python|typescript|flutter|react native|aws|azure|gcp|google cloud|vercel|supabase|postgres\w*|databases?|cloud|hosting|devops|docker|kubernetes|security|architecture)\b/,
    text: `## Technology Vix works with
- Web: React, Next.js, TypeScript, Tailwind CSS; backends in Node.js and Python
- Mobile: React Native, Flutter
- Databases: PostgreSQL (for example through Supabase) and similar
- Cloud: AWS, Google Cloud, Azure; Vercel for web hosting
- Data: BigQuery, Snowflake, Airflow, Power BI, Tableau, Metabase
- AI and ML: LLM APIs (Claude, OpenAI and open-source models), PyTorch, TensorFlow, LangChain, retrieval-augmented generation (RAG) with vector databases
- Practices: code review, automated testing, CI/CD, security best practices
Which third-party services (payment providers, hosting regions and so on) are available or best in Kenya is not covered here: say it needs checking and the team will confirm.`,
  },
];

const COMPILED = SECTIONS.map((s) => ({ ...s, global: new RegExp(s.pattern.source, 'gi') }));

const countHits = (re: RegExp, text: string) => (text.match(re) ?? []).length;

/**
 * Picks up to 3 topic sections that match the visitor's recent messages.
 * The latest message counts triple, so a short follow-up still finds its topic.
 */
export function knowledgeContext(
  messages: { role: string; content: string }[],
  maxChars = 3200
): string {
  const userMessages = messages.filter((m) => m.role === 'user');
  if (userMessages.length === 0) return '';

  const latest = userMessages[userMessages.length - 1].content;
  const earlier = userMessages
    .slice(-3, -1)
    .map((m) => m.content)
    .join(' ');

  const scored = COMPILED.map((s) => ({
    section: s,
    score: countHits(s.global, latest) * 3 + countHits(s.global, earlier),
  }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);

  const picked: string[] = [];
  let used = 0;
  for (const { section } of scored) {
    if (picked.length >= 3) break;
    if (used + section.text.length > maxChars) continue;
    picked.push(section.text);
    used += section.text.length;
  }

  return picked.length
    ? `\n\n## Reference (retrieved for this conversation)\n${picked.join('\n\n')}`
    : '';
}