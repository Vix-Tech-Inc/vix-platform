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
import { CameraCapture } from './CameraCapture';
import { VoiceRecorder } from '../voice/VoiceRecorder';
import { VoicePlayer } from '../voice/VoicePlayer';
import { VoiceControls } from '../voice/VoiceControls';
import { cn } from '@/lib/utils/cn';

type InputMode = 'text' | 'voice';

const WALLPAPER_STYLE: React.CSSProperties = {
  backgroundColor: '#EFEAE2',
  backgroundImage:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'%3E%3Cg fill='none' stroke='%23d6cfc2' stroke-width='1.2' opacity='0.6'%3E%3Ccircle cx='10' cy='10' r='3'/%3E%3Cpath d='M40 8l6 6m0-6l-6 6'/%3E%3Cpath d='M10 42q4-6 8 0t8 0'/%3E%3Crect x='42' y='40' width='9' height='9' rx='2'/%3E%3C/g%3E%3C/svg%3E\")",
};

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
  const [showCamera, setShowCamera] = useState(false);

  const isHandingOff = useRef(false);
  const widgetRef = useRef<HTMLDivElement>(null);
  const nativeCameraRef = useRef<HTMLInputElement>(null);
  const lastSpokenIdRef = useRef<string | null>(null);
  const prevInputMode = useRef<InputMode>('text');

  const showQuickReplies = messages.length <= 1;
  const currentAgentInfo = AGENTS[activeAgent];

  // ── Mode switch: never read existing history aloud; leaving voice stops audio ──
  useEffect(() => {
    lastSpokenIdRef.current = messages[messages.length - 1]?.id ?? null;
    if (prevInputMode.current === 'voice' && inputMode === 'text') {
      stopSpeaking();
      stopListening();
    }
    prevInputMode.current = inputMode;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inputMode]);

  // ── Speak replies ONLY in voice mode, and each message only once ──
  useEffect(() => {
    if (inputMode !== 'voice' || !isOpen) return;
    const last = messages[messages.length - 1];
    if (!last || last.role !== 'assistant' || last.isTyping || last.attachment) return;
    if (isLoading) return;
    if (lastSpokenIdRef.current === last.id) return;
    lastSpokenIdRef.current = last.id;
    speak(last.content, agentToVoiceType(activeAgent));
  }, [messages, isLoading, inputMode, isOpen, speak, activeAgent]);

  // ── Click outside to close ──
  useEffect(() => {
    if (!isOpen) return;
    function handleClickOutside(e: MouseEvent) {
      if (widgetRef.current && !widgetRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setShowCamera(false);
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
    lastSpokenIdRef.current = 'welcome';
  };

  // ── Camera: native camera app on touch devices, in-widget camera on desktop ──
  const openCamera = () => {
    const isTouch = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
    if (isTouch) nativeCameraRef.current?.click();
    else setShowCamera(true);
  };

  const handleCameraCapture = (file: File) => {
    setShowCamera(false);
    uploadMultiple([file]);
  };

  const handleNativeCamera = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) uploadMultiple(Array.from(files));
    e.target.value = '';
  };

  const statusDotClass = isRecording
    ? 'bg-red-400 animate-pulse'
    : isSpeaking
    ? 'bg-yellow-300 animate-pulse'
    : isLoading
    ? 'bg-[#4ADE80] animate-pulse'
    : 'bg-[#4ADE80]';

  const statusLabel = isRecording
    ? 'Listening...'
    : isSpeaking
    ? `${currentAgentInfo.name} speaking...`
    : isLoading
    ? `${currentAgentInfo.name} is typing...`
    : `${currentAgentInfo.name} is Online`;

  return (
    <div ref={widgetRef} style={{ display: 'contents' }}>
      <input
        ref={nativeCameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        onChange={handleNativeCamera}
      />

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
            className="fixed bottom-6 right-28 z-50 w-14 h-14 rounded-full bg-[#00A884] text-white shadow-lg shadow-black/20 hover:bg-[#008F72] transition-colors flex items-center justify-center group"
          >
            <MessageCircle size={26} className="group-hover:scale-110 transition-transform" />
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#4ADE80] rounded-full border-2 border-white">
              <span className="block w-full h-full bg-[#4ADE80] rounded-full animate-ping" />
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
              'fixed bottom-6 right-28 z-50 w-[385px] bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col',
              isMinimized ? 'h-auto' : 'h-[600px]'
            )}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-3 py-2.5 rounded-t-2xl bg-[#008069]">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center relative overflow-hidden text-white font-semibold flex-shrink-0">
                  {currentAgentInfo.name.charAt(0)}
                  {isRecording && (
                    <span className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full border border-white animate-pulse" />
                  )}
                </div>
                <div className="min-w-0">
                  <h3 className="text-white font-medium text-[15px] leading-tight truncate">{currentAgentInfo.name}</h3>
                  <p className="text-white/80 text-xs mt-0.5 flex items-center gap-1.5">
                    <span className={cn('w-2 h-2 rounded-full inline-block transition-colors duration-300', statusDotClass)} />
                    <span className="truncate">{statusLabel}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-0.5 flex-shrink-0">
                <button
                  onClick={() => setInputMode((m) => (m === 'text' ? 'voice' : 'text'))}
                  className="flex items-center gap-1 px-2 py-1 text-white/90 hover:text-white hover:bg-white/10 rounded-lg transition-colors text-[11px] font-medium"
                  title={inputMode === 'text' ? 'Switch to voice' : 'Switch to typing'}
                >
                  {inputMode === 'text' ? <Mic size={14} /> : <Keyboard size={14} />}
                  {inputMode === 'text' ? 'Voice' : 'Type'}
                </button>
                <button onClick={handleClear} className="p-1.5 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors" title="New conversation">
                  <RefreshCw size={15} />
                </button>
                <button onClick={() => setIsMinimized(!isMinimized)} className="p-1.5 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
                  {isMinimized ? <Maximize2 size={15} /> : <Minimize2 size={15} />}
                </button>
                <button
                  onClick={() => { setIsOpen(false); setShowCamera(false); stopSpeaking(); stopListening(); }}
                  className="p-1.5 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            {!isMinimized && (
              <div className="flex flex-col flex-1 min-h-0">
                <AnimatePresence>
                  {isSpeaking && (
                    <div className="px-4 py-2 flex justify-center bg-[#F0F2F5]">
                      <VoicePlayer isSpeaking={isSpeaking} voiceType={activeVoiceType} onStop={stopSpeaking} />
                    </div>
                  )}
                </AnimatePresence>

                <div className="flex flex-col flex-1 min-h-0" style={WALLPAPER_STYLE}>
                  <MessageList messages={messages} isLoading={isLoading} />
                  <QuickReplies show={showQuickReplies} onSelect={handleSendMessage} />
                </div>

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

                {inputMode === 'voice' && isSupported ? (
                  <div className="flex items-center justify-center gap-3 py-3 bg-[#F0F2F5] rounded-b-2xl">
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
                  <MessageInput
                    onSend={handleSendMessage}
                    isLoading={isLoading}
                    onFilesSelected={uploadMultiple}
                    onVoiceMode={isSupported ? () => setInputMode('voice') : undefined}
                    onOpenCamera={openCamera}
                  />
                )}
              </div>
            )}

            {showCamera && <CameraCapture onCapture={handleCameraCapture} onClose={() => setShowCamera(false)} />}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}