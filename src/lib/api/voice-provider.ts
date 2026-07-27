// ─── Voice Provider Abstraction ──────────────────────────────
// Amica (Marketing Strategist) → Sarah's voice — welcome + marketing
// Nex (IT Technical Operations Specialist) → Adam's voice — deep technical

export type TTSOptions = {
  text: string;
  language?: string;
  rate?: number;
  pitch?: number;
};

export type VoiceType = 'welcome' | 'technical';
export type AgentType = 'amica' | 'nex';

// ─── Agent persona definitions ────────────────────────────────
export const AGENTS = {
  amica: {
    name: 'Amica',
    title: 'Marketing Strategist',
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
  "Welcome to Vix... — We build world-class digital products and AI-powered systems right here in East Africa. " +
  "From mobile apps and custom software to data pipelines and cloud infrastructure — we turn bold ideas into real solutions. " +
  "So, what brings you here today? Tell me what you're looking for and I'll make sure you get exactly the right help.";

// ─── Amica hands off to Nex ───────────────────────────────────
export const NEX_HANDOVER_MESSAGE =
  "This is getting into some exciting technical territory! " +
  "Let me bring in Nex — our IT Technical Operations Specialist — who'll give you the full picture. " +
  "One moment...";

// ─── Nex introduces himself after handover ───────────────────
export const NEX_INTRO =
  "Hey, I'm Nex. I handle the deep technical side at Vix Technologies. " +
  "Architecture, Infrastructure, Integrations, Data pipelines, AI systems — whatever you need to understand, I've got your back. " +
  "Let's dig in. What specifically would you like to explore?";

// ─── Detect which agent should handle a message ──────────────
export function detectAgent(
  userMessage: string,
  currentAgent: AgentType
): AgentType {
  const technicalTriggers = [
    'architecture', 'infrastructure', 'database', 'api', 'backend',
    'server', 'cloud', 'deploy', 'devops', 'pipeline', 'bigquery',
    'snowflake', 'kubernetes', 'docker', 'microservices', 'schema',
    'machine learning', 'ml model', 'neural', 'training', 'data model',
    'authentication', 'security', 'encryption', 'ssl', 'oauth',
    'react', 'nextjs', 'typescript', 'node', 'python', 'flutter',
    'integration', 'webhook', 'rest', 'graphql', 'grpc',
    'scalability', 'latency', 'throughput', 'load balancer',
    'how does it work technically', 'technical details', 'under the hood',
    'system design', 'tech stack', 'framework', 'library',
  ];

  const lowerMsg = userMessage.toLowerCase();
  const isTechnical = technicalTriggers.some((kw) => lowerMsg.includes(kw));

  // Once Nex is active, he stays for the rest of the conversation
  if (currentAgent === 'nex') return 'nex';

  return isTechnical ? 'nex' : 'amica';
}

// ─── Legacy helper (used in ChatWidget auto-speak) ───────────
export function detectVoiceType(userMessage: string): VoiceType {
  return agentToVoiceType(detectAgent(userMessage, 'amica'));
}

// ─── Web Speech API Types (missing from TS default DOM lib) ──
export interface ISpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
}

export interface ISpeechRecognitionConstructor {
  new (): ISpeechRecognition;
}

declare global {
  interface Window {
    SpeechRecognition?: ISpeechRecognitionConstructor;
    webkitSpeechRecognition?: ISpeechRecognitionConstructor;
  }

  interface SpeechRecognitionEvent extends Event {
    readonly resultIndex: number;
    readonly results: SpeechRecognitionResultList;
  }

  interface SpeechRecognitionErrorEvent extends Event {
    readonly error: string;
    readonly message: string;
  }

  interface SpeechRecognitionResultList {
    readonly length: number;
    item(index: number): SpeechRecognitionResult;
    [index: number]: SpeechRecognitionResult;
  }

  interface SpeechRecognitionResult {
    readonly isFinal: boolean;
    readonly length: number;
    item(index: number): SpeechRecognitionAlternative;
    [index: number]: SpeechRecognitionAlternative;
  }

  interface SpeechRecognitionAlternative {
    readonly transcript: string;
    readonly confidence: number;
  }
}

// ─── Clean text before sending to TTS ────────────────────────
export function cleanTextForSpeech(text: string, maxLength = 500): string {
  return text
    .replace(/[*_~`#]/g, '')
    .replace(/https?:\/\/[^\s]+/g, 'link')
    .replace(/\n+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

// ─── Browser TTS (Free fallback) ─────────────────────────────
export async function browserTTS(options: TTSOptions): Promise<void> {
  return new Promise((resolve, reject) => {
    if (!window.speechSynthesis) {
      reject(new Error('Speech synthesis not supported'));
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(options.text);
    utterance.rate = options.rate ?? 1;
    utterance.pitch = options.pitch ?? 1;
    utterance.lang = options.language ?? 'en-US';

    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find(
      (v) =>
        v.name.includes('Google') ||
        v.name.includes('Microsoft') ||
        v.name.includes('Natural')
    );
    if (preferred) utterance.voice = preferred;

    utterance.onend = () => resolve();
    utterance.onerror = (e) => reject(e);

    window.speechSynthesis.speak(utterance);
  });
}

// ─── Browser STT (Free, built-in) ────────────────────────────
export function createBrowserSTT(): {
  start: () => void;
  stop: () => void;
  isSupported: boolean;
} {
  const SpeechRecognition =
    window.SpeechRecognition ?? window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    return { start: () => {}, stop: () => {}, isSupported: false };
  }

  const recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.lang = 'en-US';

  return {
    start: () => recognition.start(),
    stop: () => recognition.stop(),
    isSupported: true,
  };
}

// ─── Add this at the very bottom of your existing voice-provider.ts ───
// ─── Map agent to ElevenLabs voice type ──────────────────────
export function agentToVoiceType(agent: AgentType): VoiceType {
  return AGENTS[agent].voice;
}