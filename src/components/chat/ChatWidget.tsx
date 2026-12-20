'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Minimize2, Maximize2, RefreshCw, Mic, Keyboard } from 'lucide-react';
import { useChat } from '@/lib/hooks/useChat';
import { useVoice } from '@/lib/hooks/useVoice';
import { useVoiceStore } from '@/lib/stores/voiceStore';
import { useFileUpload } from '@/lib/hooks/useFileUpload';
import { detectAgent, agentToVoiceType, AGENTS } from '@/lib/api/voice-provider';
import { MessageList } from './MessageList';
import { MessageInput } from './MessageInput';
import { QuickReplies } from './QuickReplies';
import { VoiceRecorder } from '../voice/VoiceRecorder';
import { VoicePlayer } from '../voice/VoicePlayer';
import { VoiceControls } from '../voice/VoiceControls';
import { cn } from '@/lib/utils/cn';

type InputMode = 'text' | 'voice';

export function ChatWidget() {
  const { messages, isLoading, sendMessage, clearMessages } = useChat();
  const { uploadMultiple } = useFileUpload();
  const {
    isSupported, autoSpeak, rate, transcript, isRecording, mode,
    activeVoiceType, startListening, stopListening, speak, stopSpeaking,
    setAutoSpeak, setVolume, setRate,
  } = useVoice();
  const isSpeaking = mode === 'speaking';

  const { activeAgent, setActiveAgent } = useVoiceStore();

  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [inputMode, setInputMode] = useState<InputMode>('text');
  const isHandingOff = useRef(false);
  const widgetRef = useRef<HTMLDivElement>(null);

  const showQuickReplies = messages.length <= 1;
  const currentAgentInfo = AGENTS[activeAgent];
  const isNex = activeAgent === 'nex';

  useEffect(() => {
    if (!autoSpeak || !isOpen) return;
    const last = messages[messages.length - 1];
    if (last?.role === 'assistant' && !isLoading && !last.isTyping) {
      speak(last.content, agentToVoiceType(activeAgent));
    }
  }, [messages, autoSpeak, isLoading, speak, activeAgent, isOpen]);

  // ── Click-outside-to-close ──────────────────────────────────
  // widgetRef wraps BOTH the floating toggle button and the open panel
  // (via display:contents, so it adds no layout box of its own), so the
  // click that *opens* the widget never also triggers this close logic.
  useEffect(() => {
    if (!isOpen) return;
    function handleClickOutside(e: MouseEvent) {
      if (widgetRef.current && !widgetRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        stopSpeaking();
        stopListening();
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, stopSpeaking, stopListening]);

  const handleSendMessage = async (content: string) => {
    stopSpeaking();
    const nextAgent = detectAgent(content, activeAgent);
    if (activeAgent === 'amica' && nextAgent === 'nex' && !isHandingOff.current) {
      isHandingOff.current = true;
      setActiveAgent('nex');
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
    stopSpeaking();
  };

  const statusDotClass = isRecording
    ? 'bg-red-400 animate-pulse'
    : isSpeaking
    ? 'bg-yellow-300 animate-pulse'
    : isLoading
    ? 'bg-emerald-400 animate-pulse'
    : 'bg-emerald-400';

  const statusLabel = isRecording
    ? 'Listening...'
    : isSpeaking
    ? `${currentAgentInfo.name} speaking...`
    : isLoading
    ? `${currentAgentInfo.name} is typing...`
    : `${currentAgentInfo.name} is Online`;

  return (
    <div ref={widgetRef} style={{ display: 'contents' }}>
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            onClick={() => {
              setIsOpen(true);
              fetch('/api/analytics/track', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ eventType: 'engagement', eventName: 'chat_opened' }),
              }).catch(() => {});
            }}
            className="fixed bottom-6 right-28 z-50 w-14 h-14 rounded-full bg-primary text-white shadow-lg shadow-primary/30 hover:shadow-xl transition-shadow flex items-center justify-center group"
          >
            <MessageCircle size={24} className="group-hover:scale-110 transition-transform" />
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white">
              <span className="w-2 h-2 bg-emerald-300 rounded-full animate-ping" />
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2 }}
            className={cn(
              'fixed bottom-6 right-28 z-50 w-[385px] bg-white rounded-2xl shadow-2xl border border-gray-100 flex flex-col',
              isMinimized ? 'h-auto' : 'h-[600px]'
            )}
          >
            <div className={cn('flex items-center justify-between p-4 rounded-t-2xl transition-colors duration-500', isNex ? 'bg-purple-600' : 'bg-primary')}>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center relative overflow-hidden text-white font-semibold text-sm">
                  {currentAgentInfo.name.charAt(0)}
                  {isRecording && <span className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-red-500 rounded-full border border-white animate-pulse" />}
                </div>
                <div>
                  <h3 className="text-white font-semibold text-sm leading-none">{currentAgentInfo.name}</h3>
                  <p className="text-white/70 text-xs mt-0.5 flex items-center gap-1">
                    <span className={cn('w-1.5 h-1.5 rounded-full inline-block transition-colors duration-300', statusDotClass)} />
                    {statusLabel}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => setInputMode((m) => (m === 'text' ? 'voice' : 'text'))}
                  className="flex items-center gap-1 px-2 py-1 text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition-colors text-[11px] font-medium"
                  title={inputMode === 'text' ? 'Switch to voice' : 'Switch to typing'}
                >
                  {inputMode === 'text' ? <Mic size={13} /> : <Keyboard size={13} />}
                  {inputMode === 'text' ? 'Voice' : 'Type'}
                </button>
                <button onClick={handleClear} className="p-1.5 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-colors" title="New conversation">
                  <RefreshCw size={14} />
                </button>
                <button onClick={() => setIsMinimized(!isMinimized)} className="p-1.5 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
                  {isMinimized ? <Maximize2 size={14} /> : <Minimize2 size={14} />}
                </button>
                <button
                  onClick={() => { setIsOpen(false); stopSpeaking(); stopListening(); }}
                  className="p-1.5 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                >
                  <X size={14} />
                </button>
              </div>
            </div>

            {!isMinimized && (
              <div className="flex flex-col flex-1 min-h-0">
                <AnimatePresence>
                  {isSpeaking && (
                    <div className="px-4 pt-2 flex justify-center">
                      <VoicePlayer isSpeaking={isSpeaking} voiceType={activeVoiceType} onStop={stopSpeaking} />
                    </div>
                  )}
                </AnimatePresence>

                <QuickReplies show={showQuickReplies} onSelect={handleSendMessage} />

                <MessageList
                  messages={messages}
                  isLoading={isLoading}
                  agentName={currentAgentInfo.name}
                  agentAvatar={
                    <div className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center text-[10px] font-semibold flex-shrink-0">
                      {currentAgentInfo.name.charAt(0)}
                    </div>
                  }
                />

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

                <div className="border-t border-gray-100 px-1 py-1">
                  {inputMode === 'voice' && isSupported ? (
                    <div className="flex items-center justify-center py-3">
                      <VoiceRecorder
                        onTranscript={handleVoiceTranscript}
                        isSupported={isSupported}
                        isRecording={isRecording}
                        transcript={transcript}
                        onStart={startListening}
                        onStop={stopListening}
                      />
                      <VoiceControls
                        autoSpeak={autoSpeak}
                        volume={1}
                        rate={rate}
                        onAutoSpeakChange={setAutoSpeak}
                        onVolumeChange={setVolume}
                        onRateChange={setRate}
                        isSupported={isSupported}
                      />
                    </div>
                  ) : (
                    <div className="flex items-end gap-1.5 bg-gray-50 rounded-2xl border border-gray-200 px-2 py-1">
                      <MessageInput onSend={handleSendMessage} isLoading={isLoading} embedded onFilesSelected={uploadMultiple} />
                    </div>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}