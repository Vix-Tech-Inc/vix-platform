'use client';

import { useEffect, useRef, useCallback } from 'react';
import { useVoiceStore } from '@/lib/stores/voiceStore';
import {
  browserTTS,
  cleanTextForSpeech,
  getSpeechRecognitionCtor,
  type VoiceType,
  type ISpeechRecognition,
  type SpeechRecognitionEventLike,
  type SpeechRecognitionErrorEventLike,
} from '@/lib/api/voice-provider';

// Optional: set NEXT_PUBLIC_STT_LANG=en-KE in .env.local for Kenyan-accent recognition
const STT_LANG = process.env.NEXT_PUBLIC_STT_LANG ?? 'en-US';
const USE_ELEVENLABS = (process.env.NEXT_PUBLIC_VOICE_PROVIDER ?? 'browser') === 'elevenlabs';

type QueueItem = {
  text: string;
  voiceType: VoiceType;
  audioUrl?: Promise<string | null>; // ElevenLabs audio is fetched ahead of time
  done: () => void;
};

export interface UseVoiceOptions {
  /** Fires when the speech queue has finished playing everything it was given */
  onSpeechIdle?: () => void;
}

// After a failed TTS request (for example ElevenLabs credits used up), skip the network
// and use the browser voice for 5 minutes, instead of waiting on a failing request per sentence.
let ttsRetryAt = 0;

async function fetchAudioUrl(text: string, voiceType: VoiceType): Promise<string | null> {
  if (Date.now() < ttsRetryAt) return null;
  try {
    const response = await fetch('/api/voice/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, voiceType }),
    });
    if (!response.ok) throw new Error(`TTS API error: ${response.status}`);
    const blob = new Blob([await response.arrayBuffer()], { type: 'audio/mpeg' });
    if (blob.size === 0) throw new Error('Empty audio response');
    return URL.createObjectURL(blob);
  } catch (error) {
    ttsRetryAt = Date.now() + 5 * 60_000;
    console.error('TTS unavailable, using the browser voice for the next 5 minutes:', error);
    return null;
  }
}
export function useVoice(options: UseVoiceOptions = {}) {
  const {
    mode,
    isSupported,
    autoSpeak,
    volume,
    rate,
    transcript,
    isRecording,
    activeVoiceType,
    isMuted,
    setMode,
    setSupported,
    setTranscript,
    setRecording,
    setAutoSpeak,
    setVolume,
    setRate,
    setActiveVoiceType,
    setMuted,
  } = useVoiceStore();

  const recognitionRef = useRef<ISpeechRecognition | null>(null);
  const queueRef = useRef<QueueItem[]>([]);
  const playingRef = useRef(false);
  const generationRef = useRef(0); // bumped on every stop, so stale playback loops exit
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const cancelAudioRef = useRef<(() => void) | null>(null);

  // Latest values for long-lived callbacks, synced after each render
  const rateRef = useRef(rate);
  const volumeRef = useRef(volume);
  const mutedRef = useRef(isMuted);
  const idleRef = useRef(options.onSpeechIdle);
  useEffect(() => {
    rateRef.current = rate;
    volumeRef.current = volume;
    mutedRef.current = isMuted;
    idleRef.current = options.onSpeechIdle;
  });

  // ── Browser support check ──────────────────────────────────
  useEffect(() => {
    const hasSTT = getSpeechRecognitionCtor() !== null;
    const hasTTS = 'speechSynthesis' in window;
    setSupported(hasSTT && hasTTS);
    window.speechSynthesis?.getVoices(); // warm up the voice list
  }, [setSupported]);

  // ── Stop speaking: cancel the queue and whatever is playing ─
  const stopSpeaking = useCallback(() => {
    generationRef.current += 1;

    const pending = queueRef.current.splice(0);
    pending.forEach((item) => {
      item.audioUrl?.then((url) => url && URL.revokeObjectURL(url));
      item.done();
    });

    cancelAudioRef.current?.();
    window.speechSynthesis?.cancel();
    playingRef.current = false;

    if (useVoiceStore.getState().mode === 'speaking') setMode('off');
  }, [setMode]);

  // ── Play one queued item ───────────────────────────────────
  const playItem = useCallback(
    async (item: QueueItem, gen: number) => {
      setMode('speaking');
      setActiveVoiceType(item.voiceType);

      const url = item.audioUrl ? await item.audioUrl : null;
      if (gen !== generationRef.current) {
        if (url) URL.revokeObjectURL(url);
        return;
      }

      if (url) {
        await new Promise<void>((resolve) => {
          const audio = new Audio(url);
          audio.volume = volumeRef.current;
          audio.playbackRate = rateRef.current;
          audioRef.current = audio;

          const finish = () => {
            cancelAudioRef.current = null;
            if (audioRef.current === audio) audioRef.current = null;
            URL.revokeObjectURL(url);
            resolve();
          };
          cancelAudioRef.current = () => {
            audio.pause();
            finish();
          };
          audio.onended = finish;
          audio.onerror = finish;
          audio.play().catch((err) => {
            console.warn('Audio playback blocked:', err);
            finish();
          });
        });
        return;
      }

      await browserTTS({
        text: item.text,
        rate: rateRef.current,
        volume: volumeRef.current,
        voiceType: item.voiceType,
      });
    },
    [setMode, setActiveVoiceType]
  );

  // ── Play the queue one item at a time ──────────────────────
  const drain = useCallback(async () => {
    if (playingRef.current) return;
    playingRef.current = true;
    const gen = generationRef.current;

    while (queueRef.current.length > 0 && gen === generationRef.current) {
      const item = queueRef.current.shift()!;
      try {
        await playItem(item, gen);
      } catch (error) {
        console.error('TTS error:', error);
      }
      item.done();
    }

    if (gen === generationRef.current) {
      playingRef.current = false;
      setMode('off');
      idleRef.current?.();
    }
  }, [playItem, setMode]);

  // ── Add text to the speech queue ───────────────────────────
  const enqueueSpeech = useCallback(
    (text: string, voiceType: VoiceType = 'welcome'): Promise<void> => {
      if (mutedRef.current) return Promise.resolve();
      const clean = cleanTextForSpeech(text);
      if (!clean) return Promise.resolve();

      // Switch the mic off while the agent talks, so it doesn't hear itself
      const recognition = recognitionRef.current;
      if (recognition) {
        recognitionRef.current = null;
        try {
          recognition.abort();
        } catch {}
        setRecording(false);
      }

      return new Promise<void>((resolve) => {
        const item: QueueItem = { text: clean, voiceType, done: resolve };
        // Start fetching audio now, so it's ready when this item's turn comes
        if (USE_ELEVENLABS) item.audioUrl = fetchAudioUrl(clean, voiceType);
        queueRef.current.push(item);
        void drain();
      });
    },
    [drain, setRecording]
  );

  // ── speak(): interrupt whatever is playing, then say this ──
  const speak = useCallback(
    (text: string, voiceType: VoiceType = 'welcome'): Promise<void> => {
      stopSpeaking();
      return enqueueSpeech(text, voiceType);
    },
    [stopSpeaking, enqueueSpeech]
  );

  const isSpeechActive = useCallback(
    () => playingRef.current || queueRef.current.length > 0,
    []
  );

  // ── Start listening ────────────────────────────────────────
  const startListening = useCallback(
    (onInterim: (text: string) => void, onFinal: (text: string) => void) => {
      if (recognitionRef.current) return; // already listening

      stopSpeaking(); // tapping the mic interrupts the agent

      const Ctor = getSpeechRecognitionCtor();
      if (!Ctor) return;

      const recognition = new Ctor();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = STT_LANG;
      recognition.maxAlternatives = 1;

      recognition.onresult = (event: SpeechRecognitionEventLike) => {
        if (recognitionRef.current !== recognition) return;
        let interim = '';
        let final = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const text = event.results[i][0].transcript;
          if (event.results[i].isFinal) final += text;
          else interim += text;
        }
        if (interim) {
          setTranscript(interim);
          onInterim(interim);
        }
        if (final) {
          setTranscript(final);
          onFinal(final);
        }
      };

      recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
        if (recognitionRef.current !== recognition) return;
        // 'no-speech' and 'aborted' are normal (silence / we stopped it)
        if (event.error !== 'no-speech' && event.error !== 'aborted') {
          console.error('STT error:', event.error);
        }
      };

      recognition.onend = () => {
        if (recognitionRef.current !== recognition) return; // stale: replaced or aborted
        recognitionRef.current = null;
        setRecording(false);
        if (useVoiceStore.getState().mode === 'listen') setMode('off');
      };

      try {
        recognition.start();
        recognitionRef.current = recognition;
        setRecording(true);
        setMode('listen');
        setTranscript('');
      } catch (error) {
        console.error('Failed to start recognition:', error);
        setMode('off');
      }
    },
    [stopSpeaking, setRecording, setMode, setTranscript]
  );

  // ── Stop listening (what was said so far is still delivered) ─
  const stopListening = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {}
    setRecording(false);
    if (useVoiceStore.getState().mode === 'listen') setMode('off');
  }, [setRecording, setMode]);

  // ── Toggle mute ────────────────────────────────────────────
  const toggleMute = useCallback(() => {
    const next = !isMuted;
    setMuted(next);
    if (next) stopSpeaking();
  }, [isMuted, setMuted, stopSpeaking]);

  // ── Cleanup on unmount ─────────────────────────────────────
  useEffect(() => {
    return () => {
      stopSpeaking();
      try {
        recognitionRef.current?.abort();
      } catch {}
      recognitionRef.current = null;
    };
  }, [stopSpeaking]);

  return {
    mode,
    isSupported,
    autoSpeak,
    volume,
    rate,
    transcript,
    isRecording,
    activeVoiceType,
    isMuted,
    startListening,
    stopListening,
    speak,
    enqueueSpeech,
    isSpeechActive,
    stopSpeaking,
    toggleMute,
    setAutoSpeak,
    setVolume,
    setRate,
  };
}