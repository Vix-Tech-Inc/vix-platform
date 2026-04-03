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
    transcript, isRecording, activeVoiceType,
    setMode, setSupported, setTranscript, setRecording,
    setAutoSpeak, setVolume, setRate, setActiveVoiceType,
  } = useVoiceStore();

  const recognitionRef = useRef<ISpeechRecognition | null>(null);
  const isSpeakingRef = useRef(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Check browser support
  useEffect(() => {
    const hasSTT =
      'SpeechRecognition' in window || 'webkitSpeechRecognition' in window;
    const hasTTS = 'speechSynthesis' in window;
    setSupported(hasSTT && hasTTS);
  }, [setSupported]);

  // Initialize speech recognition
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
        if (mode === 'listen') setMode('off');
      };

      return recognition;
    },
    [mode, setMode, setRecording, setTranscript]
  );

  // Start listening
  const startListening = useCallback(
    (onInterim: (text: string) => void, onFinal: (text: string) => void) => {
      if (!isSupported || isRecording) return;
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
      }
    },
    [isSupported, isRecording, initRecognition, setRecording, setMode, setTranscript]
  );

  // Stop listening
  const stopListening = useCallback(() => {
    if (recognitionRef.current) recognitionRef.current.stop();
    setRecording(false);
    setMode('off');
  }, [setRecording, setMode]);

  // Speak — routes to ElevenLabs (Amica/Nex voices) or browser fallback
  const speak = useCallback(
    async (text: string, voiceType: VoiceType = 'welcome') => {
      if (!text || isSpeakingRef.current) return;

      try {
        isSpeakingRef.current = true;
        setMode('speaking');
        setActiveVoiceType(voiceType);

        const provider = process.env.NEXT_PUBLIC_VOICE_PROVIDER ?? 'browser';

        if (provider === 'elevenlabs') {
          const response = await fetch('/api/voice/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text, voiceType }),
          });

          if (!response.ok) throw new Error('ElevenLabs TTS failed');

          const blob = await response.blob();
          const url = URL.createObjectURL(blob);
          const audio = new Audio(url);
          audioRef.current = audio;

          audio.onended = () => {
            URL.revokeObjectURL(url);
            isSpeakingRef.current = false;
            setMode('off');
          };
          audio.onerror = () => {
            isSpeakingRef.current = false;
            setMode('off');
          };

          await audio.play();
          return;
        }

        // Browser TTS fallback
        await browserTTS({ text: cleanTextForSpeech(text, 500), rate });

      } catch (error) {
        console.error('TTS error:', error);
        try {
          await browserTTS({ text: cleanTextForSpeech(text, 300), rate });
        } catch { /* silent fallback */ }
      } finally {
        if (process.env.NEXT_PUBLIC_VOICE_PROVIDER !== 'elevenlabs') {
          isSpeakingRef.current = false;
          setMode('off');
        }
      }
    },
    [rate, setMode, setActiveVoiceType]
  );

  // Stop speaking
  const stopSpeaking = useCallback(() => {
    if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    isSpeakingRef.current = false;
    setMode('off');
  }, [setMode]);

  useEffect(() => {
    return () => { stopSpeaking(); stopListening(); };
  }, [stopSpeaking, stopListening]);

  return {
    mode, isSupported, autoSpeak, volume, rate,
    transcript, isRecording, activeVoiceType,
    startListening, stopListening, speak, stopSpeaking,
    setAutoSpeak, setVolume, setRate,
  };
}