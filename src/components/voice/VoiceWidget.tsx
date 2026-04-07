'use client';

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, VolumeX, Volume2, PhoneCall, PhoneOff } from 'lucide-react';
import { useVoice } from '@/lib/hooks/useVoice';
import { useVoiceStore } from '@/lib/stores/voiceStore';
import { useChat } from '@/lib/hooks/useChat';
import {
  detectAgent, agentToVoiceType, AGENTS,
  AMICA_GREETING, NEX_HANDOVER_MESSAGE, NEX_INTRO,
} from '@/lib/api/voice-provider';
import { cn } from '@/lib/utils/cn';

export function VoiceWidget() {
  const { sendMessage, messages } = useChat();
  const {
    mode, isRecording,
    speak, stopSpeaking, startListening, stopListening, toggleMute,
  } = useVoice();

  const {
    activeAgent, hasGreeted, isMuted: storeMuted,
    setActiveAgent, setHasGreeted, setPendingHandoff,
  } = useVoiceStore();

  const [isActive, setIsActive] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const isHandingOff = useRef(false);
  const lastMessageRef = useRef('');

  const isSpeaking = mode === 'speaking';
  const isNex = activeAgent === 'nex';
  const currentAgent = AGENTS[activeAgent];

  // ── Status label — derived, no useEffect needed ───────────
  const statusText = useMemo(() => {
    if (!isActive) return 'Talk to Vix';
    if (isRecording) return 'Listening to you...';
    if (isSpeaking) return `${currentAgent.name} is speaking...`;
    if (storeMuted) return 'Muted · Tap to unmute';
    return `${currentAgent.name} · Tap mic to speak`;
  }, [isActive, isRecording, isSpeaking, storeMuted, currentAgent]);

  // ── Start conversation + Amica greeting ───────────────────
  const startConversation = useCallback(async () => {
    setIsActive(true);
    if (hasGreeted) return;
    setHasGreeted(true);
    await new Promise((r) => setTimeout(r, 600));
    await speak(AMICA_GREETING, 'welcome');
  }, [hasGreeted, setHasGreeted, speak]);

  // ── Process user speech → AI reply → speak reply ──────────
  const handleUserSpeech = useCallback(async (text: string) => {
    if (!text.trim() || isHandingOff.current) return;

    const nextAgent = detectAgent(text, activeAgent);

    // ── Amica → Nex handoff ──────────────────────────────────
    if (activeAgent === 'amica' && nextAgent === 'nex') {
      isHandingOff.current = true;
      setPendingHandoff(true);

      await speak(NEX_HANDOVER_MESSAGE, 'welcome');
      setActiveAgent('nex');

      await new Promise((r) => setTimeout(r, 500));
      await speak(NEX_INTRO, 'technical');

      isHandingOff.current = false;
      setPendingHandoff(false);
    }

    // ── Send to AI — reply is spoken via the messages effect ─
    try {
      await sendMessage(text);
    } catch (err) {
      console.error('sendMessage error:', err);
    }
  }, [activeAgent, speak, sendMessage, setActiveAgent, setPendingHandoff]);

  // ── Auto-speak latest AI reply ────────────────────────────
  useEffect(() => {
    if (!isActive || storeMuted) return;
    const last = messages[messages.length - 1];
    if (
      last?.role === 'assistant' &&
      last.content !== lastMessageRef.current
    ) {
      lastMessageRef.current = last.content;
      speak(last.content, agentToVoiceType(activeAgent));
    }
  }, [messages, isActive, storeMuted, speak, activeAgent]);

  // ── Mic button handler ────────────────────────────────────
  const handleMicToggle = useCallback(() => {
    if (!isActive) {
      startConversation();
      return;
    }

    if (isRecording) {
      stopListening();
      return;
    }

    if (isSpeaking) stopSpeaking();

    startListening(
      () => {},
      (final) => handleUserSpeech(final)
    );
  }, [
    isActive, isRecording, isSpeaking,
    startConversation, startListening, stopListening,
    stopSpeaking, handleUserSpeech,
  ]);

  // ── End conversation ──────────────────────────────────────
  const handleEnd = useCallback(() => {
    stopSpeaking();
    stopListening();
    setIsActive(false);
    setActiveAgent('amica');
    setHasGreeted(false);
    lastMessageRef.current = '';
  }, [stopSpeaking, stopListening, setActiveAgent, setHasGreeted]);

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-center gap-3">

      {/* Status pill */}
      <AnimatePresence>
        {(isActive || isHovering) && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.9 }}
            className={cn(
              'px-4 py-2 rounded-full text-xs font-medium text-white shadow-lg whitespace-nowrap',
              isNex ? 'bg-purple-600' : 'bg-primary'
            )}
          >
            {statusText}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mute + End controls */}
      <AnimatePresence>
        {isActive && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="flex items-center gap-3"
          >
            <motion.button
              onClick={toggleMute}
              whileTap={{ scale: 0.9 }}
              title={storeMuted ? 'Unmute' : 'Mute'}
              className={cn(
                'w-11 h-11 rounded-full flex items-center justify-center shadow-md transition-all',
                storeMuted
                  ? 'bg-red-500 text-white shadow-red-500/30'
                  : 'bg-white text-gray-600 hover:bg-gray-100 shadow-gray-200/80'
              )}
            >
              {storeMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </motion.button>

            <motion.button
              onClick={handleEnd}
              whileTap={{ scale: 0.9 }}
              title="End conversation"
              className="w-11 h-11 rounded-full bg-red-500 text-white flex items-center justify-center shadow-md shadow-red-500/30 hover:bg-red-600 transition-colors"
            >
              <PhoneOff size={18} />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main button */}
      <motion.div
        className="relative"
        onHoverStart={() => setIsHovering(true)}
        onHoverEnd={() => setIsHovering(false)}
      >
        {/* Ripple rings — agent speaking */}
        {isSpeaking && !storeMuted && (
          <>
            {[0, 1, 2].map((i) => (
              <motion.span
                key={i}
                className={cn(
                  'absolute inset-0 rounded-full',
                  isNex ? 'bg-purple-500' : 'bg-primary'
                )}
                animate={{ scale: [1, 1.5 + i * 0.35], opacity: [0.35, 0] }}
                transition={{
                  duration: 1.8,
                  repeat: Infinity,
                  ease: 'easeOut',
                  delay: i * 0.45,
                }}
              />
            ))}
          </>
        )}

        {/* Recording pulse ring */}
        {isRecording && (
          <motion.span
            className="absolute inset-0 rounded-full border-4 border-red-400"
            animate={{ scale: [1, 1.15, 1], opacity: [1, 0.4, 1] }}
            transition={{ duration: 0.9, repeat: Infinity }}
          />
        )}

        {/* The button */}
        <motion.button
          onClick={handleMicToggle}
          whileTap={{ scale: 0.88 }}
          className={cn(
            'relative w-16 h-16 rounded-full text-white shadow-xl flex items-center justify-center transition-colors duration-300',
            isRecording
              ? 'bg-red-500 shadow-red-500/50'
              : isSpeaking
              ? isNex
                ? 'bg-purple-600 shadow-purple-500/50'
                : 'bg-primary shadow-primary/50'
              : isActive
              ? isNex
                ? 'bg-purple-600 shadow-purple-500/30'
                : 'bg-primary shadow-primary/30'
              : 'bg-primary shadow-primary/30 hover:bg-primary/90'
          )}
          title={
            isRecording ? 'Stop speaking'
            : isSpeaking ? 'Interrupt'
            : isActive ? 'Speak'
            : 'Start conversation'
          }
        >
          <AnimatePresence mode="wait">
            {isRecording ? (
              <motion.div key="mic-off" initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.7 }}>
                <MicOff size={26} />
              </motion.div>
            ) : isSpeaking ? (
              <motion.div
                key="bars"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-[3px]"
              >
                {[4, 7, 10, 7, 4].map((h, i) => (
                  <motion.span
                    key={i}
                    className="w-[3px] rounded-full bg-white"
                    style={{ height: `${h}px` }}
                    animate={{ scaleY: [1, 2.2, 1] }}
                    transition={{
                      duration: 0.55,
                      repeat: Infinity,
                      delay: i * 0.1,
                      ease: 'easeInOut',
                    }}
                  />
                ))}
              </motion.div>
            ) : isActive ? (
              <motion.div key="mic" initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.7 }}>
                <Mic size={26} />
              </motion.div>
            ) : (
              <motion.div key="phone" initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.7 }}>
                <PhoneCall size={26} />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.button>
      </motion.div>
    </div>
  );
}