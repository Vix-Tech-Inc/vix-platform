import { create } from 'zustand';
import type { AgentType } from '@/lib/api/voice-provider';

type VoiceMode = 'off' | 'listen' | 'speaking';

interface VoiceStore {
  // Voice state
  mode: VoiceMode;
  isSupported: boolean;
  autoSpeak: boolean;
  volume: number;
  rate: number;
  transcript: string;
  isRecording: boolean;
  activeVoiceType: 'welcome' | 'technical';
  isMuted: boolean;

  // Agent state
  activeAgent: AgentType;
  hasGreeted: boolean;
  pendingHandoff: boolean;

  // Voice setters
  setMode: (mode: VoiceMode) => void;
  setSupported: (supported: boolean) => void;
  setAutoSpeak: (auto: boolean) => void;
  setVolume: (volume: number) => void;
  setRate: (rate: number) => void;
  setTranscript: (text: string) => void;
  setRecording: (recording: boolean) => void;
  setActiveVoiceType: (type: 'welcome' | 'technical') => void;
  setMuted: (muted: boolean) => void;

  // Agent setters
  setActiveAgent: (agent: AgentType) => void;
  setHasGreeted: (greeted: boolean) => void;
  setPendingHandoff: (pending: boolean) => void;
}

export const useVoiceStore = create<VoiceStore>((set) => ({
  mode: 'off',
  isSupported: false,
  autoSpeak: false,
  volume: 1,
  rate: 1,
  transcript: '',
  isRecording: false,
  activeVoiceType: 'welcome',
  isMuted: false,

  activeAgent: 'amica',
  hasGreeted: false,
  pendingHandoff: false,

  setMode: (mode) => set({ mode }),
  setSupported: (isSupported) => set({ isSupported }),
  setAutoSpeak: (autoSpeak) => set({ autoSpeak }),
  setVolume: (volume) => set({ volume }),
  setRate: (rate) => set({ rate }),
  setTranscript: (transcript) => set({ transcript }),
  setRecording: (isRecording) => set({ isRecording }),
  setActiveVoiceType: (activeVoiceType) => set({ activeVoiceType }),
  setMuted: (isMuted) => set({ isMuted }),

  setActiveAgent: (activeAgent) => set({ activeAgent }),
  setHasGreeted: (hasGreeted) => set({ hasGreeted }),
  setPendingHandoff: (pendingHandoff) => set({ pendingHandoff }),
}));
