'use client';

import { useEffect, useRef, useCallback } from 'react';
import { useVoiceStore } from '@/lib/stores/voiceStore';
import {
  browserTTS,
  cleanTextForSpeech,
  type VoiceType,
  type ISpeechRecognition,
} from '@/lib/api/voice-provider';

export function useVoice() {
  const {
    mode, isSupported, autoSpeak, volume, rate,
    transcript, isRecording, activeVoiceType, isMuted,
    setMode, setSupported, setTranscript, setRecording,
    setAutoSpeak, setVolume, setRate, setActiveVoiceType, setMuted,
  } = useVoiceStore();

  const recognitionRef = useRef<ISpeechRecognition | null>(null);
  const isSpeakingRef = useRef(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // ── Browser support check ──────────────────────────────────
  useEffect(() => {
    const hasSTT =
      'SpeechRecognition' in window || 'webkitSpeechRecognition' in window;
    const hasTTS = 'speechSynthesis' in window;
    setSupported(hasSTT && hasTTS);
  }, [setSupported]);

  // ── Init STT recognition ───────────────────────────────────
  const initRecognition = useCallback(
    (onResult: (text: string) => void, onFinal: (text: string) => void) => {
      const SpeechRecognition =
        window.SpeechRecognition ?? window.webkitSpeechRecognition;
      if (!SpeechRecognition) return null;

      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';
      recognition.maxAlternatives = 1;

      recognition.onresult = (event: SpeechRecognitionEvent) => {
        let interim = '';
        let final = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const text = event.results[i][0].transcript;
          if (event.results[i].isFinal) final += text;
          else interim += text;
        }
        if (interim) { setTranscript(interim); onResult(interim); }
        if (final) { setTranscript(final); onFinal(final); }
      };

      recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
        console.error('STT error:', event.error);
        setRecording(false);
        setMode('off');
      };

      recognition.onend = () => {
        setRecording(false);
        setMode('off');
      };

      return recognition;
    },
    [setMode, setRecording, setTranscript]
  );

  // ── Start listening ────────────────────────────────────────
  const startListening = useCallback(
    (onInterim: (text: string) => void, onFinal: (text: string) => void) => {
      if (isRecording) return;

      // Interrupt agent if speaking
      if (isSpeakingRef.current) {
        if (audioRef.current) {
          audioRef.current.pause();
          audioRef.current = null;
        }
        window.speechSynthesis?.cancel();
        isSpeakingRef.current = false;
        setMode('off');
      }

      const recognition = initRecognition(onInterim, onFinal);
      if (!recognition) return;

      recognitionRef.current = recognition;
      try {
        recognition.start();
        setRecording(true);
        setMode('listen');
        setTranscript('');
      } catch (error) {
        console.error('Failed to start recognition:', error);
        setMode('off');
      }
    },
    [isRecording, initRecognition, setRecording, setMode, setTranscript]
  );

  // ── Stop listening ─────────────────────────────────────────
  const stopListening = useCallback(() => {
    try { recognitionRef.current?.stop(); } catch {}
    setRecording(false);
    setMode('off');
  }, [setRecording, setMode]);

  // ── SPEAK — awaits audio completion properly ───────────────
  const speak = useCallback(
    async (text: string, voiceType: VoiceType = 'welcome'): Promise<void> => {
      if (!text || isMuted) return;

      // Stop any current audio before starting new
      if (isSpeakingRef.current) {
        if (audioRef.current) {
          audioRef.current.pause();
          audioRef.current = null;
        }
        window.speechSynthesis?.cancel();
        isSpeakingRef.current = false;
        await new Promise((r) => setTimeout(r, 150));
      }

      isSpeakingRef.current = true;
      setMode('speaking');
      setActiveVoiceType(voiceType);

      const provider = process.env.NEXT_PUBLIC_VOICE_PROVIDER ?? 'browser';

      try {
        if (provider === 'elevenlabs') {
          const response = await fetch('/api/voice/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text, voiceType }),
          });

          if (!response.ok) {
            throw new Error(`TTS API error: ${response.status}`);
          }

          const blob = await response.blob();

          if (blob.size === 0) {
            throw new Error('Empty audio response from ElevenLabs');
          }

          const url = URL.createObjectURL(blob);
          const audio = new Audio(url);
          audioRef.current = audio;

          // ✅ KEY FIX: await the promise so speak() resolves only when audio ends
          await new Promise<void>((resolve) => {
            audio.onended = () => {
              URL.revokeObjectURL(url);
              audioRef.current = null;
              isSpeakingRef.current = false;
              setMode('off');
              resolve();
            };

            audio.onerror = (e) => {
              console.error('Audio error:', e);
              URL.revokeObjectURL(url);
              audioRef.current = null;
              isSpeakingRef.current = false;
              setMode('off');
              resolve(); // resolve not reject — keeps flow going
            };

            // Handle autoplay policy — browsers block audio without user gesture
            audio.play().catch((err) => {
              console.warn('Autoplay blocked:', err);
              console.warn('User must interact with page first for audio to play.');
              isSpeakingRef.current = false;
              setMode('off');
              URL.revokeObjectURL(url);
              resolve();
            });
          });

          return; // exit — don't hit finally reset
        }

        // ── Browser TTS fallback ──────────────────────────────
        const cleanText = cleanTextForSpeech(text, 500);
        await browserTTS({ text: cleanText, rate });

      } catch (error) {
        console.error('TTS error, trying browser fallback:', error);
        try {
          await browserTTS({ text: cleanTextForSpeech(text, 300), rate });
        } catch (fallback) {
          console.error('Browser TTS also failed:', fallback);
        }
      } finally {
        // Only reset for browser TTS path
        if (provider !== 'elevenlabs') {
          isSpeakingRef.current = false;
          setMode('off');
        }
      }
    },
    [rate, isMuted, setMode, setActiveVoiceType]
  );

  // ── Stop speaking ──────────────────────────────────────────
  const stopSpeaking = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
      audioRef.current = null;
    }
    window.speechSynthesis?.cancel();
    isSpeakingRef.current = false;
    setMode('off');
  }, [setMode]);

  // ── Toggle mute ────────────────────────────────────────────
  const toggleMute = useCallback(() => {
    const next = !isMuted;
    setMuted(next);
    if (next) stopSpeaking(); // muting also stops current speech
  }, [isMuted, setMuted, stopSpeaking]);

  // ── Cleanup ────────────────────────────────────────────────
  useEffect(() => {
    return () => {
      stopSpeaking();
      try { recognitionRef.current?.stop(); } catch {}
    };
  }, [stopSpeaking]);

  return {
    mode, isSupported, autoSpeak, volume, rate,
    transcript, isRecording, activeVoiceType, isMuted,
    startListening, stopListening, speak, stopSpeaking, toggleMute,
    setAutoSpeak, setVolume, setRate,
  };
}