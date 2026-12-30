// ─── AI Provider Abstraction ─────────────────────────────────
// Set AI_PROVIDER in .env.local to: 'groq' | 'claude' | 'openai' | 'mock'
//
// A failing provider is NOT hidden any more. The error is logged and the visitor
// sees an error bubble. For local development only, set AI_ALLOW_MOCK_FALLBACK=true
// to get labelled mock replies instead.

import { buildAmicaPrompt } from '@/lib/api/agent-prompts';
import { knowledgeContext } from '@/lib/knowledge/vix-knowledge';

export type AIMessage = {
  role: 'user' | 'assistant' | 'system';
  content: string;
};

export type AIResponse = {
  text: string;
  provider: string;
};

export type AIStreamChunk = { text: string };

export type ChatOptions = {
  systemPromptOverride?: string;
  maxTokens?: number;
  temperature?: number;
  /** Attach retrieved Vix knowledge to the prompt. Default true. */
  knowledge?: boolean;
};

export const VIX_SYSTEM_PROMPT = buildAmicaPrompt({});

const DEFAULT_MAX_TOKENS = 600;
const DEFAULT_TEMPERATURE = 0.5; // lower than before: fewer invented details

const REMINDER =
  '\n\nReminder: chat formatting only (light **bold** and short lists), short replies, never invent facts about Vix, and you are an AI assistant.';
  
function allowMockFallback(): boolean {
  return process.env.AI_ALLOW_MOCK_FALLBACK === 'true';
}

function describeError(error: unknown): string {
  const e = error as { status?: number; message?: string } | null;
  return `${e?.status ? `HTTP ${e.status}: ` : ''}${e?.message ?? String(error)}`;
}

function composeSystemPrompt(messages: AIMessage[], options?: ChatOptions): string {
  const base = options?.systemPromptOverride ?? VIX_SYSTEM_PROMPT;
  if (options?.knowledge === false) return base;
  return base + knowledgeContext(messages) + REMINDER;
}

// ─── Groq ─────────────────────────────────────────────────────
// Groq retires models regularly. GROQ_MODEL may hold one model id or a comma-separated
// list, tried in order. A retired model is skipped automatically and the one that works is remembered.
const DEFAULT_GROQ_MODELS = ['openai/gpt-oss-20b', 'openai/gpt-oss-120b'];

function groqModels(): string[] {
  const list = (process.env.GROQ_MODEL ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return list.length ? list : DEFAULT_GROQ_MODELS;
}

const isReasoningModel = (model: string) => model.startsWith('openai/gpt-oss');

// gpt-oss models think before answering: keep that short and keep it out of the reply
function reasoningParams(model: string) {
  return isReasoningModel(model)
    ? ({ reasoning_effort: 'low', include_reasoning: false } as const)
    : ({} as const);
}

// Reasoning tokens count against the cap, so those models get headroom.
// Reply length is still controlled by the prompt, not by this number.
function tokenBudget(model: string, requested?: number): number {
  const base = requested ?? DEFAULT_MAX_TOKENS;
  return isReasoningModel(model) ? base + 800 : base;
}

function isModelGone(error: unknown): boolean {
  const e = error as { status?: number; code?: string; error?: { error?: { code?: string } } } | null;
  const code = e?.error?.error?.code ?? e?.code;
  return e?.status === 404 || code === 'model_not_found' || code === 'model_decommissioned';
}

let cachedGroqModel: string | null = null;

async function withGroqModel<T>(run: (model: string) => Promise<T>): Promise<T> {
  const configured = groqModels();
  const candidates = cachedGroqModel
    ? [cachedGroqModel, ...configured.filter((m) => m !== cachedGroqModel)]
    : configured;

  let lastError: unknown;
  for (const model of candidates) {
    try {
      const result = await run(model);
      if (cachedGroqModel !== model) {
        cachedGroqModel = model;
        console.log(`[AI] Groq model in use: ${model}`);
      }
      return result;
    } catch (error) {
      lastError = error;
      if (!isModelGone(error)) throw error;
      console.error(`[AI] Groq model "${model}" is unavailable, trying the next one`);
      if (cachedGroqModel === model) cachedGroqModel = null;
    }
  }
  throw lastError;
}

async function groqClient() {
  const Groq = (await import('groq-sdk')).default;
  return new Groq({ apiKey: process.env.GROQ_API_KEY?.trim() });
}

async function groqChat(messages: AIMessage[], options?: ChatOptions): Promise<AIResponse> {
  const groq = await groqClient();
  const system = composeSystemPrompt(messages, options);

  return withGroqModel(async (model) => {
    const response = await groq.chat.completions.create({
      model,
      messages: [{ role: 'system', content: system }, ...messages],
      max_tokens: tokenBudget(model, options?.maxTokens),
      temperature: options?.temperature ?? DEFAULT_TEMPERATURE,
      ...reasoningParams(model),
    });
    return { text: response.choices[0]?.message?.content || '', provider: 'groq' };
  });
}

async function* groqChatStream(
  messages: AIMessage[],
  options?: ChatOptions
): AsyncGenerator<AIStreamChunk> {
  const groq = await groqClient();
  const system = composeSystemPrompt(messages, options);

  // A retired model fails here, before the first chunk, so trying the next one is safe
  const stream = await withGroqModel((model) =>
    groq.chat.completions.create({
      model,
      messages: [{ role: 'system', content: system }, ...messages],
      max_tokens: tokenBudget(model, options?.maxTokens),
      temperature: options?.temperature ?? DEFAULT_TEMPERATURE,
      stream: true as const,
      ...reasoningParams(model),
    })
  );

  for await (const chunk of stream) {
    const text = chunk.choices[0]?.delta?.content || '';
    if (text) yield { text };
  }
}

// ─── Claude (complete reply, no word-by-word streaming yet) ───
async function claudeChat(messages: AIMessage[], options?: ChatOptions): Promise<AIResponse> {
  const Anthropic = (await import('@anthropic-ai/sdk')).default;
  const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  const response = await anthropic.messages.create({
    model: process.env.CLAUDE_MODEL || 'claude-sonnet-4-20250514',
    max_tokens: options?.maxTokens ?? DEFAULT_MAX_TOKENS,
    temperature: options?.temperature ?? DEFAULT_TEMPERATURE,
    system: composeSystemPrompt(messages, options),
    messages: messages
      .filter((m) => m.role !== 'system')
      .map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content })),
  });

  const block = response.content[0];
  return { text: block && block.type === 'text' ? block.text : '', provider: 'claude' };
}

// ─── OpenAI (complete reply, no word-by-word streaming yet) ───
async function openaiChat(messages: AIMessage[], options?: ChatOptions): Promise<AIResponse> {
  const OpenAI = (await import('openai')).default;
  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  const response = await openai.chat.completions.create({
    model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    messages: [{ role: 'system', content: composeSystemPrompt(messages, options) }, ...messages],
    max_tokens: options?.maxTokens ?? DEFAULT_MAX_TOKENS,
    temperature: options?.temperature ?? DEFAULT_TEMPERATURE,
  });

  return { text: response.choices[0]?.message?.content || '', provider: 'openai' };
}

// ─── Mock: clearly labelled, only for AI_PROVIDER=mock or the dev fallback ───
const MOCK_PREFIX = '(Dev mock: the AI provider is not connected.) ';

const GREETING_PATTERN = /\b(hello+|hi+|hey+|howdy|greetings|good\s?(morning|afternoon|evening))\b/i;

function isPureGreeting(message: string): boolean {
  if (!GREETING_PATTERN.test(message)) return false;
  const rest = message.replace(GREETING_PATTERN, '').replace(/[.,!?]/g, '').trim();
  const filler = new Set(['there', 'amica', 'vix', 'team', 'guys']);
  const words = rest.split(/\s+/).filter(Boolean);
  return words.length === 0 || words.every((w) => filler.has(w.toLowerCase()));
}

async function mockChat(messages: AIMessage[]): Promise<AIResponse> {
  await new Promise((r) => setTimeout(r, 400));
  const last = messages[messages.length - 1]?.content ?? '';
  const text = isPureGreeting(last)
    ? "Hi there! I'm Amica, Vix Technologies' assistant. What can I help you with today?"
    : 'This is a placeholder reply. Set AI_PROVIDER=groq and add a valid GROQ_API_KEY in .env.local to get real answers.';
  return { text: MOCK_PREFIX + text, provider: 'mock' };
}

async function* mockChatStream(messages: AIMessage[]): AsyncGenerator<AIStreamChunk> {
  const { text } = await mockChat(messages);
  for (const word of text.split(' ')) {
    await new Promise((r) => setTimeout(r, 30));
    yield { text: word + ' ' };
  }
}

// ─── Main entry points ────────────────────────────────────────
export async function chat(messages: AIMessage[], options?: ChatOptions): Promise<AIResponse> {
    const provider = (process.env.AI_PROVIDER || 'mock').trim().toLowerCase();
  try {
    if (provider === 'groq') return await groqChat(messages, options);
    if (provider === 'claude') return await claudeChat(messages, options);
    if (provider === 'openai') return await openaiChat(messages, options);
    return await mockChat(messages);
  } catch (error) {
    console.error(`[AI] ${provider} request failed -> ${describeError(error)}`);
    if (allowMockFallback()) return mockChat(messages);
    throw error;
  }
}

export async function* streamChat(
  messages: AIMessage[],
  options?: ChatOptions
): AsyncGenerator<AIStreamChunk> {
  const provider = (process.env.AI_PROVIDER || 'mock').trim().toLowerCase();
  try {
    if (provider === 'groq') {
      yield* groqChatStream(messages, options);
      return;
    }
    if (provider === 'claude' || provider === 'openai') {
      const { text } =
        provider === 'claude'
          ? await claudeChat(messages, options)
          : await openaiChat(messages, options);
      yield { text };
      return;
    }
    yield* mockChatStream(messages);
  } catch (error) {
    console.error(`[AI] ${provider} stream failed -> ${describeError(error)}`);
    if (allowMockFallback()) {
      yield* mockChatStream(messages);
      return;
    }
    throw error;
  }
}

// ─── Location-aware prompt for Amica (used by /api/chat) ─────
export function buildLocationAwarePrompt(
  country?: string,
  currency?: string,
  language?: string
): string {
  return buildAmicaPrompt({ country, currency, language });
}