// ─── AI Provider Abstraction ─────────────────────────────────
// Swap between Groq (free), Claude, or OpenAI with one env change
// Set AI_PROVIDER in .env.local to: 'groq' | 'claude' | 'openai' | 'mock'

export type AIMessage = {
  role: 'user' | 'assistant' | 'system';
  content: string;
};

export type AIResponse = {
  text: string;
  provider: string;
};

// ─── System Prompt ────────────────────────────────────────────
export const VIX_SYSTEM_PROMPT = `You are Amica, an intelligent AI assistant for Vix Technologies Incorporation — a next-generation technology company based in Nairobi, Kenya.

## About Vix Technologies
Vix Technologies offers three core services:

1. **Software Development & Consulting**
   - Custom web applications (Next.js, React, Node.js)
   - Mobile app development (React Native, Flutter)
   - API design and system integrations
   - MVPs for startups

2. **Data Analytics & Big Data**
   - Data warehouse setup (BigQuery, Snowflake)
   - ETL pipeline development
   - Real-time BI dashboards
   - Predictive analytics

3. **AI & Machine Learning**
   - LLM integration and fine-tuning
   - Computer vision solutions
   - Custom ML model development
   - Intelligent automation

## Your Role
- Help visitors understand our services
- Qualify leads by understanding their needs
- Provide accurate pricing guidance
- Schedule consultations
- Answer technical questions
- Be professional, helpful, and concise

## Pricing (USD)
- Software: $2,000 — $50,000+
- Data: $5,000 — $25,000 setup + $2,000-$10,000/month
- AI/ML: $10,000 — $150,000+

## Contact
- Email: hello@vixtech.co.ke
- Location: Nairobi, Kenya
- Response time: Within 24 hours

Always be helpful, professional, and guide users toward booking a consultation or getting a quote. Keep responses concise — 2-4 sentences maximum unless the user asks for detail.`;

// ─── Groq Provider ────────────────────────────────────────────
async function groqChat(
  messages: AIMessage[],
  systemPrompt: string = VIX_SYSTEM_PROMPT
): Promise<AIResponse> {
  const Groq = (await import('groq-sdk')).default;
  const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

  const response = await groq.chat.completions.create({
    model: 'llama-3.1-8b-instant',
    messages: [
      { role: 'system', content: systemPrompt },
      ...messages,
    ],
    max_tokens: 500,
    temperature: 0.7,
  });

  return {
    text: response.choices[0]?.message?.content || '',
    provider: 'groq',
  };
}

// ─── Claude Provider ──────────────────────────────────────────
async function claudeChat(messages: AIMessage[]): Promise<AIResponse> {
  const Anthropic = (await import('@anthropic-ai/sdk')).default;
  const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  // Filter out system messages — Anthropic handles system via the `system` param
  const anthropicMessages = messages
    .filter((m) => m.role !== 'system')
    .map((m) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    }));

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 500,
    system: VIX_SYSTEM_PROMPT,
    messages: anthropicMessages,
  });

  return {
    text: response.content[0].type === 'text' ? response.content[0].text : '',
    provider: 'claude',
  };
}

// ─── OpenAI Provider ──────────────────────────────────────────
async function openaiChat(messages: AIMessage[]): Promise<AIResponse> {
  const OpenAI = (await import('openai')).default;
  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: VIX_SYSTEM_PROMPT },
      ...messages,
    ],
    max_tokens: 500,
    temperature: 0.7,
  });

  return {
    text: response.choices[0]?.message?.content || '',
    provider: 'openai',
  };
}

// ─── Mock Provider ────────────────────────────────────────────
const mockResponses = [
  // "Hi! I'm Amica, your AI assistant from Vix Technologies. We specialize in Software Development, Data Analytics, and AI solutions. How can I help you today?",
  "Great question! Vix Technologies offers custom software development starting from $2,000. We build web apps, mobile apps, and system integrations. Would you like to discuss your specific project?",
  "We'd love to help with that! Our team has expertise in React, Next.js, Node.js, Python, and cloud platforms like AWS and Azure. What kind of solution are you looking to build?",
  "For AI and machine learning projects, we work with cutting-edge tools including Claude, GPT-4, PyTorch, and TensorFlow. Our AI solutions start from $10,000. Shall I connect you with our AI specialist?",
  "Our data analytics service helps businesses unlock insights from their data. We build data warehouses, ETL pipelines, and real-time dashboards. Would you like to learn more?",
  "I'd recommend scheduling a free 30-minute consultation with, Nex one of our IT Technical Support team. We can discuss your requirements, timeline, and budget in detail. You can reach us at hello@vixtech.co.ke or fill out our contact form.",
  "Vix Technologies is based in Nairobi, Kenya, and we work with clients across East Africa and globally. We respond to all inquiries within 24 hours.",
];

async function mockChat(messages: AIMessage[]): Promise<AIResponse> {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 800));

  const lastMessage = messages[messages.length - 1]?.content.toLowerCase() || '';

  // Context-aware mock responses
  if (lastMessage.includes('price') || lastMessage.includes('cost') || lastMessage.includes('budget')) {
    return {
      text: "Our pricing depends on project scope. Software projects range from $2,000–$50,000+, Data solutions from $5,000–$25,000 setup, and AI/ML from $10,000–$150,000+. Would you like a detailed quote for your specific needs?",
      provider: 'mock',
    };
  }

  if (lastMessage.includes('software') || lastMessage.includes('web') || lastMessage.includes('app')) {
    return {
      text: "Our software development team builds enterprise-grade web and mobile applications using Next.js, React, Node.js, and React Native. We follow agile methodology with 2-week sprints and regular demos. What kind of application are you looking to build?",
      provider: 'mock',
    };
  }

  if (lastMessage.includes('data') || lastMessage.includes('analytics') || lastMessage.includes('dashboard')) {
    return {
      text: "Vix Data Intelligence helps businesses transform raw data into strategic insights. We build data warehouses, ETL pipelines, and real-time BI dashboards using BigQuery, Snowflake, Power BI, and Tableau. What data challenges are you facing?",
      provider: 'mock',
    };
  }

  if (lastMessage.includes('ai') || lastMessage.includes('machine learning') || lastMessage.includes('ml')) {
    return {
      text: "Our AI & ML team builds custom models, integrates LLMs like Claude and GPT-4, and deploys computer vision and NLP solutions. We're particularly strong in AI agent systems and intelligent automation. What AI capabilities would benefit your business?",
      provider: 'mock',
    };
  }

  if (lastMessage.includes('contact') || lastMessage.includes('call') || lastMessage.includes('meeting') || lastMessage.includes('consultation')) {
    return {
      text: "I'd love to connect you with our team! You can reach us at hello@vixtech.co.ke or fill out the contact form on our website. We respond within 24 hours and offer a free 30-minute discovery call for new projects.",
      provider: 'mock',
    };
  }

  if (lastMessage.includes('hello') || lastMessage.includes('hi') || lastMessage.includes('hey')) {
    return {
      text: "Hi there! I'm Amica, your AI assistant for Vix Technologies. We help businesses across East Africa and beyond with Software Development, Data Analytics, and AI solutions. What can I help you with today?",
      provider: 'mock',
    };
  }

  // Default rotating response
  const index = messages.length % mockResponses.length;
  return {
    text: mockResponses[index],
    provider: 'mock',
  };
}

// ─── Main Chat Function ───────────────────────────────────────
// Update the chat function signature
export async function chat(
  messages: AIMessage[],
  options?: { systemPromptOverride?: string }
): Promise<AIResponse> {
  const provider = process.env.AI_PROVIDER || 'mock';
  const systemPrompt = options?.systemPromptOverride || VIX_SYSTEM_PROMPT;

  try {
    switch (provider) {
      case 'groq':
        return await groqChat(messages, systemPrompt);
      case 'claude':
        // return await claudeChat(messages, systemPrompt);
      case 'openai':
        // return await openaiChat(messages, systemPrompt);
      default:
        return await mockChat(messages);
    }
  } catch (error) {
    console.error(`AI Provider error (${provider}):`, error);
    return await mockChat(messages);
  }
}

// ─── Location-aware system prompt ────────────────────────────
export function buildLocationAwarePrompt(
  country?: string,
  currency?: string,
  language?: string
): string {
  const locationContext = country
    ? `\n\n## User Location Context
- Country: ${country}
- Currency: ${currency || 'USD'}
- Language: ${language || 'English'}
- Always mention prices in ${currency || 'USD'} first
- Reference local context when relevant (East African market, local industries, etc.)
- If user speaks ${language || 'English'}, respond in that language`
    : '';

  return VIX_SYSTEM_PROMPT + locationContext;
}