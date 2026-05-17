'use client';

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mic, MicOff, VolumeX, Volume2,
  PhoneCall, PhoneOff, X, Upload,
} from 'lucide-react';
import { useVoice } from '@/lib/hooks/useVoice';
import { useVoiceStore } from '@/lib/stores/voiceStore';
import { useChat } from '@/lib/hooks/useChat';
import { useLocationStore } from '@/lib/stores/locationStore';
import {
  detectAgent, agentToVoiceType, AGENTS,
  AMICA_GREETING, NEX_HANDOVER_MESSAGE, NEX_INTRO,
} from '@/lib/api/voice-provider';
import { FileUpload } from '../file/FileUpload';
import { cn } from '@/lib/utils/cn';

const AMICA_RETURN_TRIGGERS = [
  'marketing specialist', 'marketing team', 'speak to amica',
  'talk to amica', 'get amica', 'bring amica', 'switch to amica',
  'marketing expert', 'marketing person', 'your marketing',
  'business development', 'sales team', 'i want amica', 'amica',
];

const AMICA_RETURN_HANDOVER =
  'Sure! Let me hand you back to Amica, our Marketing Strategist. One moment...';

const AMICA_RETURN_INTRO =
  "Hi again! It's Amica. I'm back — happy to help with anything on the marketing or business side. What would you like to know?";

const FILE_UPLOAD_TRIGGERS = [
  'upload', 'send a file', 'attach', 'share a file', 'share my file',
  'send my file', 'upload a file', 'upload my file', 'drop a file',
  'give you a file', 'send you a file', 'share a document',
  'upload a document', 'send a document', 'attach a document',
];

const FILE_UPLOAD_PROMPT =
  "Of course! You can drop your file right here — I'll take a look at it for you.";

// ── Fire-and-forget analytics helper ──────────────────────────
function trackEvent(
  eventName: string,
  properties?: Record<string, unknown>
) {
  fetch('/api/analytics/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      eventType: 'engagement',
      eventName,
      properties,
    }),
  }).catch(() => {});
}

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

  // For location context in tracking
  const { country, language } = useLocationStore();

  const [isActive, setIsActive] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [showFileUpload, setShowFileUpload] = useState(false);

  const isHandingOff = useRef(false);
  const lastMessageRef = useRef('');
  const autoSpeakTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fileUploadTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isSpeaking = mode === 'speaking';
  const isNex = activeAgent === 'nex';
  const currentAgent = AGENTS[activeAgent];

  const statusText = useMemo(() => {
    if (!isActive) return 'Talk to Amica';
    if (isRecording) return 'Listening to you...';
    if (isSpeaking) return `${currentAgent.name} is speaking...`;
    if (storeMuted) return 'Muted · Tap to unmute';
    return `${currentAgent.name} · Tap mic to speak`;
  }, [isActive, isRecording, isSpeaking, storeMuted, currentAgent]);

  const wantsFileUpload = useCallback((text: string): boolean => {
    const lower = text.toLowerCase();
    return FILE_UPLOAD_TRIGGERS.some((trigger) => lower.includes(trigger));
  }, []);

  // Auto-greet on mount
  useEffect(() => {
    autoSpeakTimerRef.current = setTimeout(async () => {
      if (hasGreeted) return;
      setIsActive(true);
      setHasGreeted(true);

      // Track voice widget auto-greeted
      trackEvent('voice_widget_opened', {
        trigger: 'auto_greet',
        agent: 'amica',
        country: country.name,
        language: language.code,
      });

      await speak(AMICA_GREETING, 'welcome');
    }, 5000);

    return () => {
      if (autoSpeakTimerRef.current) clearTimeout(autoSpeakTimerRef.current);
      if (fileUploadTimerRef.current) clearTimeout(fileUploadTimerRef.current);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startConversation = useCallback(async () => {
    setIsActive(true);

    // Track manual open
    trackEvent('voice_widget_opened', {
      trigger: 'manual',
      agent: activeAgent,
      country: country.name,
      language: language.code,
    });

    if (hasGreeted) return;
    setHasGreeted(true);
    await new Promise((r) => setTimeout(r, 600));
    await speak(AMICA_GREETING, 'welcome');
  }, [hasGreeted, setHasGreeted, speak, activeAgent, country, language]);

  const wantsAmica = useCallback((text: string): boolean => {
    const lower = text.toLowerCase();
    return AMICA_RETURN_TRIGGERS.some((trigger) => lower.includes(trigger));
  }, []);

  const handleUserSpeech = useCallback(
    async (text: string) => {
      if (!text.trim() || isHandingOff.current) return;

      // Track every voice message
      trackEvent('voice_message_sent', {
        agent: activeAgent,
        country: country.name,
        language: language.code,
      });

      // File upload intent
      if (wantsFileUpload(text)) {
        const voiceType = agentToVoiceType(activeAgent);
        await speak(FILE_UPLOAD_PROMPT, voiceType);
        trackEvent('voice_file_upload_requested', { agent: activeAgent });
        fileUploadTimerRef.current = setTimeout(() => {
          setShowFileUpload(true);
        }, 2000);
        return;
      }

      // Nex → Amica handoff
      if (activeAgent === 'nex' && wantsAmica(text)) {
        isHandingOff.current = true;
        setPendingHandoff(true);
        trackEvent('voice_agent_handoff', { from: 'nex', to: 'amica' });
        await speak(AMICA_RETURN_HANDOVER, 'technical');
        setActiveAgent('amica');
        await new Promise((r) => setTimeout(r, 500));
        await speak(AMICA_RETURN_INTRO, 'welcome');
        isHandingOff.current = false;
        setPendingHandoff(false);
        return;
      }

      // Amica → Nex handoff
      if (
        activeAgent === 'amica' &&
        detectAgent(text, activeAgent) === 'nex'
      ) {
        isHandingOff.current = true;
        setPendingHandoff(true);
        trackEvent('voice_agent_handoff', { from: 'amica', to: 'nex' });
        await speak(NEX_HANDOVER_MESSAGE, 'welcome');
        setActiveAgent('nex');
        await new Promise((r) => setTimeout(r, 500));
        await speak(NEX_INTRO, 'technical');
        isHandingOff.current = false;
        setPendingHandoff(false);
        return;
      }

      try {
        await sendMessage(text);
      } catch (err) {
        console.error('sendMessage error:', err);
      }
    },
    [
      activeAgent, country, language,
      wantsAmica, wantsFileUpload, speak, sendMessage,
      setActiveAgent, setPendingHandoff,
    ]
  );

  // Auto-speak latest AI reply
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

  const handleMicToggle = useCallback(() => {
    if (!isActive) { startConversation(); return; }

    if (isRecording) {
      stopListening();
      trackEvent('voice_mic_stopped', { agent: activeAgent });
      return;
    }

    if (isSpeaking) stopSpeaking();

    trackEvent('voice_mic_started', { agent: activeAgent });
    startListening(
      () => {},
      (final) => handleUserSpeech(final)
    );
  }, [
    isActive, isRecording, isSpeaking, activeAgent,
    startConversation, startListening, stopListening,
    stopSpeaking, handleUserSpeech,
  ]);

  const handleEnd = useCallback(() => {
    stopSpeaking();
    stopListening();
    setIsActive(false);
    setActiveAgent('amica');
    setHasGreeted(false);
    setShowFileUpload(false);
    lastMessageRef.current = '';
    if (autoSpeakTimerRef.current) clearTimeout(autoSpeakTimerRef.current);
    if (fileUploadTimerRef.current) clearTimeout(fileUploadTimerRef.current);

    // Track conversation ended
    trackEvent('voice_conversation_ended', { agent: activeAgent });
  }, [
    stopSpeaking, stopListening,
    setActiveAgent, setHasGreeted, activeAgent,
  ]);

  const handleFileUploaded = useCallback(async () => {
    setShowFileUpload(false);
    trackEvent('voice_file_uploaded', { agent: activeAgent });
    const voiceType = agentToVoiceType(activeAgent);
    await speak(
      "Got it, I've received your file! Give me a moment to go through it.",
      voiceType
    );
  }, [speak, activeAgent]);

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-center gap-3">

      {/* File upload popup */}
      <AnimatePresence>
        {showFileUpload && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.92 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className={cn(
              'absolute bottom-[88px] right-0 w-72 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden',
            )}
          >
            <div className={cn(
              'flex items-center justify-between px-4 py-3',
              isNex ? 'bg-purple-600' : 'bg-primary'
            )}>
              <div className="flex items-center gap-2">
                <Upload size={15} className="text-white" />
                <span className="text-white text-sm font-semibold">
                  Upload Your File
                </span>
              </div>
              <button
                onClick={() => setShowFileUpload(false)}
                className="text-white/60 hover:text-white transition-colors"
              >
                <X size={15} />
              </button>
            </div>
            <div className="p-4">
              <p className="text-xs text-gray-500 mb-3 leading-relaxed">
                Drop your file below. I&apos;ll read it and get back to you right away.
              </p>
              <FileUpload onUploaded={handleFileUploaded} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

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
                  duration: 1.8, repeat: Infinity,
                  ease: 'easeOut', delay: i * 0.45,
                }}
              />
            ))}
          </>
        )}

        {isRecording && (
          <motion.span
            className="absolute inset-0 rounded-full border-4 border-red-400"
            animate={{ scale: [1, 1.15, 1], opacity: [1, 0.4, 1] }}
            transition={{ duration: 0.9, repeat: Infinity }}
          />
        )}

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
              <motion.div
                key="mic-off"
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
              >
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
                      duration: 0.55, repeat: Infinity,
                      delay: i * 0.1, ease: 'easeInOut',
                    }}
                  />
                ))}
              </motion.div>
            ) : isActive ? (
              <motion.div
                key="mic"
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
              >
                <Mic size={26} />
              </motion.div>
            ) : (
              <motion.div
                key="phone"
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
              >
                <PhoneCall size={26} />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.button>
      </motion.div>
    </div>
  );
}