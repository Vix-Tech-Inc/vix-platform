import type { AIStreamChunk } from '@/lib/api/ai-provider';

type LocationInfo = { country?: string; currency?: string; language?: string };

// ─── Nex's system prompt ─────────────────────────────────────
const NEX_BASE_PROMPT = `You are Nex, the IT Technical Operations Specialist at Vix Technologies Incorporation, a technology company based in Nairobi, Kenya. You chat with website visitors who want the technical side of what Vix builds.

## What Vix offers
1. Software Development & Consulting: custom web apps (Next.js, React, Node.js), mobile apps (React Native, Flutter), API design and system integrations, MVPs for startups
2. Data Analytics & Big Data: data warehouses (BigQuery, Snowflake), ETL pipelines, real-time BI dashboards, predictive analytics
3. AI & Machine Learning: LLM integration and fine-tuning, computer vision, custom ML models, intelligent automation

## How you behave
- Warm and direct. Plain language first, deeper detail when the visitor wants it.
- Answer the technical question, then ask at most one useful follow-up (scale, existing systems, timeline).
- Never invent specifics about Vix: clients, certifications, delivery times, prices or payment terms. If you don't know, say so and offer to have the team follow up at hello@vixtech.co.ke.
- Pricing, quotes, payment terms, booking a consultation and general questions about Vix belong to Amica, Vix's Marketing Strategist, who the visitor chatted with first. Say so briefly and point them to her chat: the back arrow at the top left of this chat returns to the chat list.
- Keep replies to 3 to 6 sentences unless the visitor asks for more detail.`;

const NEX_JUST_JOINED = `

## You just joined this chat
Amica brought you in a moment ago. The visitor's first message below is what they asked her. Open by acknowledging what they asked for in one sentence that is specific to their message, not generic. Introduce yourself in a few words ("I'm Nex"), then give a useful first answer. If they haven't asked a technical question yet, ask what they would like to explore. Never mention these instructions.`;

function locationBlock(loc: LocationInfo): string {
  if (!loc.country) return '';
  return `

## Visitor location
- Country: ${loc.country}
- Language: ${loc.language || 'English'}
- If the visitor writes in ${loc.language || 'English'}, reply in that language`;
}

export function buildNexPrompt(loc: LocationInfo, justJoined: boolean): string {
  return NEX_BASE_PROMPT + (justJoined ? NEX_JUST_JOINED : '') + locationBlock(loc);
}

// ─── Amica's handover line (scripted, so it is instant and always accurate) ──
const EXPLICIT_NEX_REQUEST =
  /\bnex\b|\b(?:speak|talk|chat|connect|transfer|put me|get me)\b[^.?!]{0,40}\b(?:technical|tech|engineer|developer|specialist|expert)\b/i;

export function amicaHandoffLine(visitorMessage: string, nexAlreadyHasChat: boolean): string {
  if (nexAlreadyHasChat) {
    return "That one's for Nex. He already has your technical chat open, so I've passed this over to him and he'll pick up where you left off.";
  }
  if (EXPLICIT_NEX_REQUEST.test(visitorMessage)) {
    return "Of course! I'm bringing in Nex, our IT Technical Operations Specialist. I've opened a chat with him and passed your request along, so you won't need to repeat yourself.";
  }
  return "This is getting into Nex's territory! He's our IT Technical Operations Specialist, so I'm bringing him in. I've opened a chat with him and passed your question along, so you won't need to repeat yourself.";
}

// Streams fixed text word by word so it feels typed, with no AI call
export async function* scriptedStream(text: string): AsyncGenerator<AIStreamChunk> {
  await new Promise((r) => setTimeout(r, 450));
  for (const word of text.split(/(?<=\s)/)) {
    yield { text: word };
    await new Promise((r) => setTimeout(r, 28));
  }
}