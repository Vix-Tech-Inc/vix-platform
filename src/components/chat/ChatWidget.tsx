'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Minimize2, Maximize2, RefreshCw, Bot, VolumeX } from 'lucide-react';
import { useChat } from '@/lib/hooks/useChat';
import { useVoice } from '@/lib/hooks/useVoice';
import { useVoiceStore } from '@/lib/stores/voiceStore';
import {
  detectAgent,
  agentToVoiceType,
  AGENTS,
  AMICA_GREETING,
  NEX_HANDOVER_MESSAGE,
  NEX_INTRO,
} from '@/lib/api/voice-provider';
import { MessageList } from './MessageList';
import { MessageInput } from './MessageInput';
import { QuickReplies } from './QuickReplies';
import { VoiceRecorder } from '../voice/VoiceRecorder';
import { VoicePlayer } from '../voice/VoicePlayer';
import { VoiceControls } from '../voice/VoiceControls';
import { cn } from '@/lib/utils/cn';

export function ChatWidget() {
  const { messages, isLoading, sendMessage, clearMessages } = useChat();
  const {
    mode, isSupported, autoSpeak, rate, transcript, isRecording, activeVoiceType,
    startListening, stopListening, speak, stopSpeaking,
    setAutoSpeak, setVolume, setRate,
  } = useVoice();

  const { activeAgent, hasGreeted, setActiveAgent, setHasGreeted } = useVoiceStore();

  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isHoveringFab, setIsHoveringFab] = useState(false);
  const isHandingOff = useRef(false);

  const showQuickReplies = messages.length <= 1;
  const currentAgentInfo = AGENTS[activeAgent];
  const isNex = activeAgent === 'nex';
  const isSpeaking = mode === 'speaking';

  // ── Greet on page load (not on widget open) ────────────────
  useEffect(() => {
    if (hasGreeted) return;

    const greet = async () => {
      setHasGreeted(true);
      // Wait for page to settle before speaking
      await new Promise((r) => setTimeout(r, 1500));
      await speak(AMICA_GREETING, 'welcome');
    };

    greet();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // intentionally empty — runs once on mount

  // ── Auto-speak AI replies with correct agent voice ─────────
  useEffect(() => {
    if (!autoSpeak) return;
    const last = messages[messages.length - 1];
    if (last?.role === 'assistant' && !isLoading) {
      speak(last.content, agentToVoiceType(activeAgent));
    }
  }, [messages, autoSpeak, isLoading, speak, activeAgent]);

  // ── Send message with Amica → Nex handoff detection ────────
  const handleSendMessage = async (content: string) => {
    stopSpeaking();
    const nextAgent = detectAgent(content, activeAgent);

    if (activeAgent === 'amica' && nextAgent === 'nex' && !isHandingOff.current) {
      isHandingOff.current = true;
      await speak(NEX_HANDOVER_MESSAGE, 'welcome');
      setActiveAgent('nex');
      await new Promise((r) => setTimeout(r, 400));
      await speak(NEX_INTRO, 'technical');
      isHandingOff.current = false;
    }

    await sendMessage(content);
  };

  const handleVoiceTranscript = (text: string) => {
    if (text.trim()) handleSendMessage(text);
  };

  const handleClear = () => {
    clearMessages();
    setActiveAgent('amica');
    setHasGreeted(false);
    stopSpeaking();
  };

  const handleClose = () => {
    setIsOpen(false);
    stopSpeaking();
    stopListening();
  };

  const statusLabel = isRecording
    ? 'Listening...'
    : isSpeaking
    ? `${currentAgentInfo.name} speaking...`
    : `${currentAgentInfo.name} · ${currentAgentInfo.title}`;

  return (
    <>
      {/* ── Floating Action Button ──────────────────────────── */}
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            className="fixed bottom-6 right-6 z-50"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
          >
            {/* Ripple rings — only when speaking */}
            {isSpeaking && (
              <>
                <motion.span
                  className="absolute inset-0 rounded-full bg-primary"
                  animate={{ scale: [1, 2.2], opacity: [0.35, 0] }}
                  transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }}
                />
                <motion.span
                  className="absolute inset-0 rounded-full bg-primary"
                  animate={{ scale: [1, 1.7], opacity: [0.25, 0] }}
                  transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut', delay: 0.4 }}
                />
                <motion.span
                  className="absolute inset-0 rounded-full bg-primary"
                  animate={{ scale: [1, 1.4], opacity: [0.2, 0] }}
                  transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut', delay: 0.8 }}
                />
              </>
            )}

            {/* The button itself */}
            <motion.button
              onClick={() => isSpeaking && isHoveringFab ? stopSpeaking() : setIsOpen(true)}
              onHoverStart={() => setIsHoveringFab(true)}
              onHoverEnd={() => setIsHoveringFab(false)}
              whileTap={{ scale: 0.92 }}
              className={cn(
                'relative w-14 h-14 rounded-full text-white shadow-lg transition-shadow flex items-center justify-center',
                isSpeaking
                  ? 'bg-primary shadow-primary/40 shadow-xl'
                  : 'bg-primary shadow-primary/30 hover:shadow-xl'
              )}
            >
              {/* Mute overlay — shown on hover while speaking */}
              <AnimatePresence>
                {isSpeaking && isHoveringFab && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    className="absolute inset-0 rounded-full bg-red-500 flex items-center justify-center"
                    title="Mute"
                  >
                    <VolumeX size={22} />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Default icon */}
              <AnimatePresence mode="wait">
                {isSpeaking && !isHoveringFab ? (
                  // Sound wave bars when speaking
                  <motion.div
                    key="bars"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center gap-0.5"
                  >
                    {[3, 5, 7, 5, 3].map((h, i) => (
                      <motion.span
                        key={i}
                        className="w-1 rounded-full bg-white"
                        style={{ height: `${h}px` }}
                        animate={{ scaleY: [1, 2, 1] }}
                        transition={{
                          duration: 0.6,
                          repeat: Infinity,
                          delay: i * 0.1,
                          ease: 'easeInOut',
                        }}
                      />
                    ))}
                  </motion.div>
                ) : (
                  <motion.div
                    key="icon"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <MessageCircle size={24} className="group-hover:scale-110 transition-transform" />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Online indicator dot */}
              {!isSpeaking && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white">
                  <span className="w-2 h-2 bg-emerald-300 rounded-full animate-ping" />
                </span>
              )}
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Chat Window ─────────────────────────────────────── */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2 }}
            className={cn(
              'fixed bottom-6 right-6 z-50 w-[380px] bg-white rounded-2xl shadow-2xl border border-gray-100 flex flex-col',
              isMinimized ? 'h-auto' : 'h-[580px]'
            )}
          >
            {/* Header */}
            <div
              className={cn(
                'flex items-center justify-between p-4 rounded-t-2xl transition-colors duration-500',
                isNex ? 'bg-purple-600' : 'bg-primary'
              )}
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center relative">
                  <Bot size={18} className="text-white" />
                  {isRecording && (
                    <span className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-red-500 rounded-full border border-white animate-pulse" />
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-white font-semibold text-sm leading-none">
                      {currentAgentInfo.name}
                    </h3>
                    <span className="text-white/60 text-xs">· VIX AI</span>
                  </div>
                  <p className="text-white/70 text-xs mt-0.5 flex items-center gap-1">
                    <span className={cn(
                      'w-1.5 h-1.5 rounded-full inline-block',
                      isRecording ? 'bg-red-400 animate-pulse' :
                      isSpeaking ? 'bg-yellow-300 animate-pulse' :
                      'bg-emerald-400'
                    )} />
                    {statusLabel}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {isSpeaking && (
                  <motion.button
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    onClick={stopSpeaking}
                    className="p-1.5 text-white/80 hover:text-white hover:bg-red-500/30 rounded-lg transition-colors"
                    title="Mute"
                  >
                    <VolumeX size={14} />
                  </motion.button>
                )}
                <button onClick={handleClear} className="p-1.5 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-colors" title="New conversation">
                  <RefreshCw size={14} />
                </button>
                <button onClick={() => setIsMinimized(!isMinimized)} className="p-1.5 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
                  {isMinimized ? <Maximize2 size={14} /> : <Minimize2 size={14} />}
                </button>
                <button onClick={handleClose} className="p-1.5 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
                  <X size={14} />
                </button>
              </div>
            </div>

            {/* Agent badge */}
            {!isMinimized && (
              <div className={cn(
                'flex items-center gap-2 px-4 py-2 text-xs border-b transition-colors duration-500',
                isNex
                  ? 'bg-purple-50 border-purple-100 text-purple-700'
                  : 'bg-blue-50 border-blue-100 text-blue-700'
              )}>
                <span className={cn('w-2 h-2 rounded-full', isNex ? 'bg-purple-500' : 'bg-primary')} />
                <span className="font-medium">{currentAgentInfo.name}</span>
                <span className="text-gray-400">·</span>
                <span className="text-gray-500">{currentAgentInfo.title}</span>
              </div>
            )}

            {!isMinimized && (
              <>
                <AnimatePresence>
                  {isSpeaking && (
                    <div className="px-4 pt-2 flex justify-center">
                      <VoicePlayer
                        isSpeaking={isSpeaking}
                        voiceType={activeVoiceType}
                        onStop={stopSpeaking}
                      />
                    </div>
                  )}
                </AnimatePresence>

                <QuickReplies show={showQuickReplies} onSelect={handleSendMessage} />
                <MessageList messages={messages} isLoading={isLoading} />

                <AnimatePresence>
                  {isRecording && transcript && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="px-4 py-2 bg-red-50 border-t border-red-100"
                    >
                      <p className="text-xs text-red-600 italic">🎤 {transcript}...</p>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="border-t border-gray-100">
                  <div className="p-3">
                    <div className="flex items-end gap-2 bg-gray-50 rounded-xl border border-gray-200 p-2">
                      {isSupported && (
                        <VoiceRecorder
                          onTranscript={handleVoiceTranscript}
                          isSupported={isSupported}
                          isRecording={isRecording}
                          transcript={transcript}
                          onStart={startListening}
                          onStop={stopListening}
                        />
                      )}
                      <MessageInput onSend={handleSendMessage} isLoading={isLoading} embedded />
                      {isSupported && (
                        <VoiceControls
                          autoSpeak={autoSpeak} volume={1} rate={rate}
                          onAutoSpeakChange={setAutoSpeak}
                          onVolumeChange={setVolume}
                          onRateChange={setRate}
                          isSupported={isSupported}
                        />
                      )}
                    </div>
                    <p className="text-xs text-gray-400 text-center mt-2">
                      {isSupported ? '🎤 Voice · ⌨️ Type · Enter to send' : '⌨️ Type your message · Enter to send'}
                    </p>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}