// ─── Voice Provider Abstraction ──────────────────────────────
// Amica (Vix Marketing Strategist) → welcome + marketing voice
// Nex (IT Technical Operations Specialist) → deep technical voice

export type VoiceType = 'welcome' | 'technical';
export type AgentType = 'amica' | 'nex';

export type TTSOptions = {
  text: string;
  language?: string;
  rate?: number;
  pitch?: number;
  volume?: number;
  voiceType?: VoiceType;
};

// ─── Agent persona definitions ────────────────────────────────
export const AGENTS = {
  amica: {
    name: 'Amica',
    title: 'Vix Marketing Strategist',
    voice: 'welcome' as VoiceType,
  },
  nex: {
    name: 'Nex',
    title: 'IT Technical Operations Specialist',
    voice: 'technical' as VoiceType,
  },
} as const;

// ─── Amica's opening greeting (spoken on first visit) ────────
export const AMICA_GREETING =
  "Hi there! I'm Amica, Vix Technologies' Marketing Strategist. " +
  'Welcome to Vix... — We build world-class digital products and AI-powered systems right here in East Africa. ' +
  'From mobile apps and custom software to data pipelines and cloud infrastructure — we turn bold ideas into real solutions. ' +
  "So, what brings you here today? Tell me what you're looking for and I'll make sure you get exactly the right help.";

// ─── Amica hands off to Nex ───────────────────────────────────
export const NEX_HANDOVER_MESSAGE =
  'This is getting into some exciting technical territory! ' +
  "Let me bring in Nex — our IT Technical Operations Specialist — who'll give you the full picture. " +
  'One moment...';

// ─── Nex introduces himself after handover ───────────────────
export const NEX_INTRO =
  "Hey, I'm Nex. I handle the deep technical side at Vix Technologies. " +
  "Architecture, Infrastructure, Integrations, Data pipelines, AI systems — whatever you need to understand, I've got your back. " +
  "Let's dig in. What specifically would you like to explore?";

// ─── Detect which agent should handle a message ──────────────
const TECHNICAL_TRIGGERS = [
  'architecture',
  'infrastructure',
  'database',
  'api',
  'backend',
  'server',
  'cloud',
  'deploy',
  'devops',
  'pipeline',
  'bigquery',
  'snowflake',
  'kubernetes',
  'docker',
  'microservices',
  'schema',
  'machine learning',
  'ml model',
  'neural',
  'training',
  'data model',
  'authentication',
  'security',
  'encryption',
  'ssl',
  'oauth',
  'react',
  'nextjs',
  'typescript',
  'node',
  'python',
  'flutter',
  'integration',
  'webhook',
  'rest',
  'graphql',
  'grpc',
  'scalability',
  'latency',
  'throughput',
  'load balancer',
  'how does it work technically',
  'technical details',
  'under the hood',
  'system design',
  'tech stack',
  'framework',
  'library',
  'Nex',
  'technical operations',
  'technical specialist',
  'technical expert',
  'technical consultant',
  'technical advisor',
  'technical architect',
  'technical engineer',
  'technical lead',
  'technical',
  'technicalities',
  'technical stuff',
  'wireframe',
  'prototype',
  'mockup',
  'technical documentation',
  'technical specifications',
  'technical requirements',
  'technical implementation',
  'technical solution',
  'technical approach',
  'technical strategy',
  'technical plan',
  'technical roadmap',
  'technical analysis',
  'technical evaluation',
  'technical assessment',
  'technical review',
  'technical audit',
  'technical testing',
  'technical validation',
  'technical verification',
  'technical troubleshooting',
  'technical debugging',
  'technical optimization',
  'technical performance',
  'technical scalability',
  'technical reliability',
  'technical maintainability',
  'technical support',
  'technical assistance',
  'technical guidance',
  'technical advice',
  'technical recommendations',
];

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Whole-word match (optional plural), so "capital" ≠ "api" and "interest" ≠ "rest"
const TECHNICAL_PATTERN = new RegExp(
  `\\b(?:${TECHNICAL_TRIGGERS.map(escapeRegex).join('|')})(?:e?s)?\\b`,
  'i'
);

export function detectAgent(
  userMessage: string,
  currentAgent: AgentType
): AgentType {
  // Once Nex is active, he stays for the rest of the conversation
  if (currentAgent === 'nex') return 'nex';
  return TECHNICAL_PATTERN.test(userMessage) ? 'nex' : 'amica';
}

// ─── Legacy helper ───────────────────────────────────────────
export function detectVoiceType(userMessage: string): VoiceType {
  return agentToVoiceType(detectAgent(userMessage, 'amica'));
}

// ─── Map agent to voice type ─────────────────────────────────
export function agentToVoiceType(agent: AgentType): VoiceType {
  return AGENTS[agent].voice;
}

// ─── Web Speech API types ────────────────────────────────────
// Deliberately NOT declared globally: lib.dom.d.ts already ships its own
// SpeechRecognition* types and redeclaring them causes TS2717 conflicts.
// These local types have different names and are reached through a cast.
interface SpeechAlternativeLike {
  readonly transcript: string;
  readonly confidence: number;
}

interface SpeechResultLike {
  readonly isFinal: boolean;
  readonly length: number;
  readonly [index: number]: SpeechAlternativeLike;
}

export interface SpeechRecognitionEventLike extends Event {
  readonly resultIndex: number;
  readonly results: {
    readonly length: number;
    readonly [index: number]: SpeechResultLike;
  };
}

export interface SpeechRecognitionErrorEventLike extends Event {
  readonly error: string;
  readonly message?: string;
}

export interface ISpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
}

export interface ISpeechRecognitionConstructor {
  new (): ISpeechRecognition;
}

type SpeechWindow = {
  SpeechRecognition?: ISpeechRecognitionConstructor;
  webkitSpeechRecognition?: ISpeechRecognitionConstructor;
};

export function getSpeechRecognitionCtor(): ISpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as SpeechWindow;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

// ─── Clean text before sending to TTS ────────────────────────
// Used per sentence, so the old 500-char cut-off on whole replies is gone.
export function cleanTextForSpeech(text: string, maxLength = 400): string {
  return text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // markdown links → label only
    .replace(/https?:\/\/\S+/g, 'link')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '') // emoji would be read aloud by name
    .replace(/^\s*[-•*]\s+/gm, '') // list bullets
    .replace(/[*_~`#>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

// ─── Split a streaming reply into speakable sentences ────────
// Call repeatedly with the text that has not been spoken yet.
// While streaming (isFinal = false) it only returns sentences whose end is
// confirmed; short ones are merged with the next so the voice doesn't stutter.
// When isFinal = true it also returns whatever text is left over.
export function extractSpeakable(
  text: string,
  isFinal: boolean,
  minLen = 12
): { sentences: string[]; consumed: number } {
  const sentences: string[] = [];
  let start = 0;
  const re = /[.!?]+["'”’)\]]*(?:\s+|$)|\n+/g;
  let m: RegExpExecArray | null;

  while ((m = re.exec(text)) !== null) {
    const end = m.index + m[0].length;
    const atEnd = end >= text.length;
    // "2." at the very end of a stream might become "2.5": wait for confirmation
    if (atEnd && !isFinal && !/\s$/.test(m[0])) break;

    const piece = text.slice(start, end).trim();
    if (piece.length >= minLen || (isFinal && atEnd)) {
      if (piece) sentences.push(piece);
      start = end;
    }
  }

  if (isFinal) {
    const rest = text.slice(start).trim();
    if (rest) sentences.push(rest);
    start = text.length;
  }

  return { sentences, consumed: start };
}

// ─── Voice selection ─────────────────────────────────────────
const FEMALE_HINTS = ['female', 'zira', 'aria', 'jenny', 'samantha', 'susan', 'hazel', 'libby', 'sonia', 'michelle', 'natasha'];
const MALE_HINTS = ['male', 'david', 'guy', 'mark', 'ryan', 'daniel', 'george', 'alex', 'james', 'christopher', 'eric'];

function scoreVoice(voice: SpeechSynthesisVoice, voiceType: VoiceType): number {
  const name = voice.name.toLowerCase();
  let score = 0;
  if (/natural|online/.test(name)) score += 3;
  if (name.includes('google')) score += 2;
  const isFemale = FEMALE_HINTS.some((h) => name.includes(h));
  const isMale = !name.includes('female') && MALE_HINTS.some((h) => name.includes(h));
  if (voiceType === 'welcome' && isFemale) score += 4;
  if (voiceType === 'technical' && isMale) score += 4;
  return score;
}

export function pickVoice(
  voices: SpeechSynthesisVoice[],
  voiceType: VoiceType,
  lang = 'en-US'
): SpeechSynthesisVoice | null {
  const base = lang.slice(0, 2).toLowerCase();
  const sameLang = voices.filter((v) => v.lang.toLowerCase().startsWith(base));
  const candidates = sameLang.length > 0 ? sameLang : voices;
  if (candidates.length === 0) return null;

  let best = candidates[0];
  let bestScore = -1;
  for (const v of candidates) {
    const s = scoreVoice(v, voiceType);
    if (s > bestScore) {
      best = v;
      bestScore = s;
    }
  }
  return best;
}

// Chrome returns an empty voice list on the first call; wait for 'voiceschanged'
async function getVoicesReady(): Promise<SpeechSynthesisVoice[]> {
  const synth = window.speechSynthesis;
  const now = synth.getVoices();
  if (now.length > 0) return now;

  return new Promise((resolve) => {
    const finish = () => {
      synth.removeEventListener('voiceschanged', finish);
      clearTimeout(timer);
      resolve(synth.getVoices());
    };
    const timer = setTimeout(finish, 1200);
    synth.addEventListener('voiceschanged', finish);
  });
}

// ─── Browser TTS (free, instant start) ───────────────────────
// Chrome can garbage-collect an utterance mid-speech and never fire onend,
// so we keep a module-level reference to it while it is playing.
let activeUtterance: SpeechSynthesisUtterance | null = null;

export async function browserTTS(options: TTSOptions): Promise<void> {
  if (typeof window === 'undefined' || !window.speechSynthesis) {
    throw new Error('Speech synthesis not supported');
  }

  const voices = await getVoicesReady();
  const rate = options.rate ?? 1;

  return new Promise<void>((resolve, reject) => {
    const utterance = new SpeechSynthesisUtterance(options.text);
    utterance.rate = rate;
    utterance.pitch = options.pitch ?? 1;
    utterance.volume = options.volume ?? 1;

    const lang = options.language ?? 'en-US';
    const voice = pickVoice(voices, options.voiceType ?? 'welcome', lang);
    if (voice) utterance.voice = voice;
    utterance.lang = voice?.lang ?? lang;

    // Safety net in case the browser never fires onend
    const maxMs = Math.max(5000, ((options.text.length / 10) * 1000) / rate + 4000);
    const timer = setTimeout(() => resolve(), maxMs);

    utterance.onend = () => {
      clearTimeout(timer);
      if (activeUtterance === utterance) activeUtterance = null;
      resolve();
    };
    utterance.onerror = (e) => {
      clearTimeout(timer);
      if (activeUtterance === utterance) activeUtterance = null;
      // cancel() fires an error event. That is an intentional stop, not a failure.
      if (e.error === 'interrupted' || e.error === 'canceled') resolve();
      else reject(new Error(`Speech error: ${e.error}`));
    };

    activeUtterance = utterance;
    window.speechSynthesis.speak(utterance);
  });
}

// ─── Browser STT (free, built-in) ────────────────────────────
export function createBrowserSTT(): {
  start: () => void;
  stop: () => void;
  isSupported: boolean;
} {
  const Ctor = getSpeechRecognitionCtor();
  if (!Ctor) return { start: () => {}, stop: () => {}, isSupported: false };

  const recognition = new Ctor();
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.lang = 'en-US';

  return {
    start: () => recognition.start(),
    stop: () => recognition.stop(),
    isSupported: true,
  };
}