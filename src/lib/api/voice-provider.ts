// ─── Voice Provider Abstraction ──────────────────────────────
// Dual-voice system: Sarah (welcome) + Adam Stone (technical)

export type TTSOptions = {
  text: string;
  language?: string;
  rate?: number;
  pitch?: number;
};

export type VoiceType = 'welcome' | 'technical';

// ─── Web Speech API Types ─────────────────────────────────────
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

  // ─── Missing Web Speech API event types ──────────────────────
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

// ─── Detect which voice to use based on message context ──────
export function detectVoiceType(userMessage: string): VoiceType {
  const technicalKeywords = [
    'how does', 'tell me more', 'explain', 'architecture',
    'technology', 'stack', 'build', 'develop', 'project',
    'pricing', 'cost', 'timeline', 'api', 'database',
    'react', 'nextjs', 'python', 'ml', 'ai model',
    'integration', 'deploy', 'infrastructure', 'cloud',
    'bigquery', 'snowflake', 'flutter', 'mobile', 'backend',
    'node', 'typescript', 'server', 'hosting', 'devops',
    'machine learning', 'data', 'analytics', 'pipeline',
  ];

  const lowerMessage = userMessage.toLowerCase();
  const isTechnical = technicalKeywords.some((kw) =>
    lowerMessage.includes(kw)
  );

  return isTechnical ? 'technical' : 'welcome';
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