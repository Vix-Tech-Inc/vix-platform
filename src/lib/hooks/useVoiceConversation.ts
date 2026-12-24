'use client';

import { useCallback, useEffect, useRef } from 'react';
import { useVoice } from '@/lib/hooks/useVoice';
import { agentToVoiceType, extractSpeakable, type AgentType } from '@/lib/api/voice-provider';
import type { ChatMessage } from '@/lib/stores/chatStore';

type InputMode = 'text' | 'voice';

interface UseVoiceConversationOptions {
  messages: ChatMessage[];
  isLoading: boolean;
  inputMode: InputMode;
  isOpen: boolean;
  activeAgent: AgentType;
  /** Called when the mic auto-reopens after a reply and the user speaks */
  onUserSpeech: (text: string) => void;
}

const noop = () => {};

export function useVoiceConversation({
  messages,
  isLoading,
  inputMode,
  isOpen,
  activeAgent,
  onUserSpeech,
}: UseVoiceConversationOptions) {
  const idleRef = useRef<() => void>(noop);
  const voice = useVoice({ onSpeechIdle: () => idleRef.current() });
  const { startListening, stopListening, stopSpeaking, enqueueSpeech, isSpeechActive } = voice;

  const liveRef = useRef(false); // hands-free session is on (user tapped the mic)
  const awaitingReplyRef = useRef(false); // a voice turn was sent and its reply hasn't finished yet
  const spokenRef = useRef<{ id: string | null; chars: number }>({ id: null, chars: 0 });

  const messagesRef = useRef(messages);
  const isLoadingRef = useRef(isLoading);
  const inputModeRef = useRef(inputMode);
  const isOpenRef = useRef(isOpen);
  const onUserSpeechRef = useRef(onUserSpeech);
  useEffect(() => {
    messagesRef.current = messages;
    isLoadingRef.current = isLoading;
    inputModeRef.current = inputMode;
    isOpenRef.current = isOpen;
    onUserSpeechRef.current = onUserSpeech;
  });

  // The mic reopens by itself after a voice reply has been fully spoken
  const handleAutoFinal = useCallback((text: string) => {
    if (!text.trim()) return;
    awaitingReplyRef.current = true;
    onUserSpeechRef.current(text);
  }, []);

  const tryResume = useCallback(() => {
    if (!liveRef.current || !awaitingReplyRef.current) return;
    if (inputModeRef.current !== 'voice' || !isOpenRef.current) return;
    if (isLoadingRef.current || isSpeechActive()) return; // reply still being written or spoken
    awaitingReplyRef.current = false;
    startListening(noop, handleAutoFinal);
  }, [isSpeechActive, startListening, handleAutoFinal]);

  useEffect(() => {
    idleRef.current = tryResume;
  }, [tryResume]);

  // ── NEW: switching to the other agent's chat ───────────────
  // Whatever is already in that chat is never read aloud. This does not touch
  // the hands-free session, so the mic keeps working across a handover.
  useEffect(() => {
    const list = messagesRef.current;
    const last = list[list.length - 1];
    spokenRef.current = { id: last?.id ?? null, chars: last?.content.length ?? 0 };
  }, [activeAgent]);

  // ── Entering/leaving voice mode or closing the widget ──────
  // Whatever is already on screen is never read aloud, and leaving voice silences everything.
  useEffect(() => {
    const list = messagesRef.current;
    const last = list[list.length - 1];
    spokenRef.current = { id: last?.id ?? null, chars: last?.content.length ?? 0 };
    liveRef.current = false;
    awaitingReplyRef.current = false;
    if (inputMode !== 'voice' || !isOpen) {
      stopSpeaking();
      stopListening();
    }
  }, [inputMode, isOpen, stopSpeaking, stopListening]);

  // ── Speak the reply sentence by sentence while it streams ──
  useEffect(() => {
    if (inputMode !== 'voice' || !isOpen) return;
    if (messages.length < 2) return; // nothing to answer yet
    const last = messages[messages.length - 1];
    if (last.role !== 'assistant' || last.attachment) return;

    const spoken = spokenRef.current;
    if (spoken.id !== last.id) spokenRef.current = { id: last.id, chars: 0 };

    const unspoken = last.content.slice(spokenRef.current.chars);
    const { sentences, consumed } = extractSpeakable(unspoken, !isLoading);
    spokenRef.current.chars += consumed;

    const voiceType = agentToVoiceType(activeAgent);
    sentences.forEach((sentence) => {
      void enqueueSpeech(sentence, voiceType);
    });

    // Reply finished and there was nothing left to say: reopen the mic now
    if (!isLoading && sentences.length === 0 && !isSpeechActive()) tryResume();
  }, [messages, isLoading, inputMode, isOpen, activeAgent, enqueueSpeech, isSpeechActive, tryResume]);

  // ── For the mic button (VoiceRecorder) ─────────────────────
  const beginTurn = useCallback(
    (onInterim: (text: string) => void, onFinal: (text: string) => void) => {
      liveRef.current = true;

      // Interrupting the agent: she stays quiet for the rest of that reply
      const list = messagesRef.current;
      const last = list[list.length - 1];
      if (last?.role === 'assistant') {
        spokenRef.current = { id: last.id, chars: Number.MAX_SAFE_INTEGER };
      }

      startListening(onInterim, (text) => {
        awaitingReplyRef.current = true;
        onFinal(text);
      });
    },
    [startListening]
  );

  const endSession = useCallback(() => {
    liveRef.current = false;
    awaitingReplyRef.current = false;
    stopListening();
  }, [stopListening]);

  return { ...voice, beginTurn, endSession };
}