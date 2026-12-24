'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageCircle, X, Minimize2, Maximize2, RefreshCw, Mic, Keyboard, Trash2, Lock, ArrowLeft,
} from 'lucide-react';
import { useChat } from '@/lib/hooks/useChat';
import { useChatSync } from '@/lib/hooks/useChatSync';
import { useVoiceConversation } from '@/lib/hooks/useVoiceConversation';
import { useFileUpload } from '@/lib/hooks/useFileUpload';
import { AGENTS } from '@/lib/api/voice-provider';
import { THREAD_IDS } from '@/lib/stores/chatStore';
import { MessageList } from './MessageList';
import { MessageInput } from './MessageInput';
import { QuickReplies } from './QuickReplies';
import { CameraCapture } from './CameraCapture';
import { ChatList, AGENT_COLORS } from './ChatList';
import { VoiceRecorder } from '../voice/VoiceRecorder';
import { VoicePlayer } from '../voice/VoicePlayer';
import { VoiceControls } from '../voice/VoiceControls';
import { cn } from '@/lib/utils/cn';

type InputMode = 'text' | 'voice';
type View = 'thread' | 'list';

const NOTICE_KEY = 'vix_chat_notice_seen';

const WALLPAPER_STYLE: React.CSSProperties = {
  backgroundColor: '#EFEAE2',
  backgroundImage:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'%3E%3Cg fill='none' stroke='%23d6cfc2' stroke-width='1.2' opacity='0.6'%3E%3Ccircle cx='10' cy='10' r='3'/%3E%3Cpath d='M40 8l6 6m0-6l-6 6'/%3E%3Cpath d='M10 42q4-6 8 0t8 0'/%3E%3Crect x='42' y='40' width='9' height='9' rx='2'/%3E%3C/g%3E%3C/svg%3E\")",
};

export function ChatWidget() {
  const {
    threads, activeThread, messages, isLoading, isThreadLoading,
    sendMessage, openThread, startNewConversation, deleteMyHistory,
  } = useChat();
  const { uploadMultiple } = useFileUpload();

  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [view, setView] = useState<View>('thread');
  const [inputMode, setInputMode] = useState<InputMode>('text');
  const [showCamera, setShowCamera] = useState(false);
  const [noticeSeen, setNoticeSeen] = useState(() => {
    try {
      return typeof window !== 'undefined' && localStorage.getItem(NOTICE_KEY) === '1';
    } catch {
      return false;
    }
  });

  const widgetRef = useRef<HTMLDivElement>(null);
  const nativeCameraRef = useRef<HTMLInputElement>(null);

  // Restores the visitor's chats on open/refresh and keeps other tabs in step
  useChatSync(isOpen);

  const handleSendMessage = async (content: string): Promise<void> => {
    voice.stopSpeaking();
    await sendMessage(content);
  };

  // The open chat's agent decides the voice. Replies are spoken sentence by sentence (voice mode only).
  const voice = useVoiceConversation({
    messages,
    isLoading: isThreadLoading,
    inputMode,
    isOpen: isOpen && view === 'thread',
    activeAgent: activeThread,
    onUserSpeech: (text) => {
      void handleSendMessage(text);
    },
  });

  const isSpeaking = voice.mode === 'speaking';
  const currentAgentInfo = AGENTS[activeThread];
  const hasNex = threads.nex.messages.length > 0;
  const showQuickReplies = activeThread === 'amica' && messages.length <= 1;
  const totalUnread = THREAD_IDS.reduce((n, id) => n + threads[id].unread, 0);
  const otherUnread = THREAD_IDS.filter((id) => id !== activeThread).reduce(
    (n, id) => n + threads[id].unread,
    0
  );

  // Click anywhere outside the widget to close it
  useEffect(() => {
    if (!isOpen) return;
    function handleClickOutside(e: MouseEvent) {
      if (widgetRef.current && !widgetRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setShowCamera(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const handleVoiceTranscript = (text: string) => {
    if (text.trim()) void handleSendMessage(text);
  };

  const handleOpenThread = (id: typeof activeThread) => {
    openThread(id);
    setView('thread');
  };

  const handleNewConversation = () => {
    if (messages.length > 2) {
      const ok = window.confirm(
        `Start a new conversation with ${currentAgentInfo.name}? This chat will be cleared.`
      );
      if (!ok) return;
    }
    voice.endSession();
    voice.stopSpeaking();
    void startNewConversation();
  };

  const handleDeleteHistory = async () => {
    const confirmed = window.confirm(
      'Delete all your chat history (Amica and Nex) from our servers? This cannot be undone.'
    );
    if (!confirmed) return;
    voice.endSession();
    voice.stopSpeaking();
    const ok = await deleteMyHistory();
    if (ok) setView('thread');
    else window.alert('Sorry, we could not delete your history right now. Please try again.');
  };

  const dismissNotice = () => {
    setNoticeSeen(true);
    try {
      localStorage.setItem(NOTICE_KEY, '1');
    } catch {}
  };

  const closeWidget = () => {
    setIsOpen(false);
    setShowCamera(false);
  };

  // Camera: native camera app on touch devices, in-widget camera on desktop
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

  const statusDotClass = voice.isRecording
    ? 'bg-red-400 animate-pulse'
    : isSpeaking
    ? 'bg-yellow-300 animate-pulse'
    : 'bg-[#4ADE80]' + (isThreadLoading ? ' animate-pulse' : '');

  const statusLabel = voice.isRecording
    ? 'Listening...'
    : isSpeaking
    ? `${currentAgentInfo.name} speaking...`
    : isThreadLoading
    ? `${currentAgentInfo.name} is typing...`
    : `${currentAgentInfo.name} is Online`;

  return (
    <div ref={widgetRef} style={{ display: 'contents' }}>
      <input ref={nativeCameraRef} type="file" accept="image/*" capture="environment" hidden onChange={handleNativeCamera} />

      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            onClick={() => {
              setIsOpen(true);
              setView('thread');
              fetch('/api/analytics/track', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ eventType: 'engagement', eventName: 'chat_opened' }),
              }).catch(() => {});
            }}
            className="fixed bottom-6 right-28 z-50 w-14 h-14 rounded-full bg-[#00A884] text-white shadow-lg shadow-black/20 hover:bg-[#008F72] transition-colors flex items-center justify-center group"
          >
            <MessageCircle size={26} className="group-hover:scale-110 transition-transform" />
            {totalUnread > 0 ? (
              <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-red-500 border-2 border-white text-[11px] font-medium flex items-center justify-center">
                {totalUnread}
              </span>
            ) : (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#4ADE80] rounded-full border-2 border-white">
                <span className="block w-full h-full bg-[#4ADE80] rounded-full animate-ping" />
              </span>
            )}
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
            {view === 'list' ? (
              <div className="flex items-center justify-between px-4 py-3 rounded-t-2xl bg-[#008069]">
                <h3 className="text-white font-medium text-[17px]">Vix Technologies</h3>
                <div className="flex items-center gap-0.5">
                  <button onClick={handleDeleteHistory} className="p-1.5 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors" title="Delete my chat history">
                    <Trash2 size={15} />
                  </button>
                  <button onClick={() => setIsMinimized(!isMinimized)} className="p-1.5 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
                    {isMinimized ? <Maximize2 size={15} /> : <Minimize2 size={15} />}
                  </button>
                  <button onClick={closeWidget} className="p-1.5 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
                    <X size={15} />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between px-2 py-2.5 rounded-t-2xl bg-[#008069]">
                <div className="flex items-center gap-2 min-w-0">
                  {hasNex && (
                    <button
                      onClick={() => setView('list')}
                      className="relative p-1.5 text-white/90 hover:text-white hover:bg-white/10 rounded-full transition-colors flex-shrink-0"
                      aria-label="Back to chats"
                      title="Back to chats"
                    >
                      <ArrowLeft size={18} />
                      {otherUnread > 0 && (
                        <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#25D366] text-[10px] font-medium text-white flex items-center justify-center">
                          {otherUnread}
                        </span>
                      )}
                    </button>
                  )}
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center relative text-white font-semibold flex-shrink-0 border-2 border-white/30"
                    style={{ backgroundColor: AGENT_COLORS[activeThread] }}
                  >
                    {currentAgentInfo.name.charAt(0)}
                    {voice.isRecording && (
                      <span className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-red-500 rounded-full border border-white animate-pulse" />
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
                  <button onClick={handleNewConversation} className="p-1.5 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors" title={`New conversation with ${currentAgentInfo.name}`}>
                    <RefreshCw size={15} />
                  </button>
                  <button onClick={handleDeleteHistory} className="p-1.5 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors" title="Delete my chat history">
                    <Trash2 size={15} />
                  </button>
                  <button onClick={() => setIsMinimized(!isMinimized)} className="p-1.5 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
                    {isMinimized ? <Maximize2 size={15} /> : <Minimize2 size={15} />}
                  </button>
                  <button onClick={closeWidget} className="p-1.5 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
                    <X size={15} />
                  </button>
                </div>
              </div>
            )}

            {!isMinimized && view === 'list' && (
              <ChatList threads={threads} activeThread={activeThread} onOpen={handleOpenThread} />
            )}

            {!isMinimized && view === 'thread' && (
              <div className="flex flex-col flex-1 min-h-0">
                <AnimatePresence>
                  {isSpeaking && (
                    <div className="px-4 py-2 flex justify-center bg-[#F0F2F5]">
                      <VoicePlayer isSpeaking={isSpeaking} voiceType={voice.activeVoiceType} onStop={voice.stopSpeaking} />
                    </div>
                  )}
                </AnimatePresence>

                <div className="flex flex-col flex-1 min-h-0" style={WALLPAPER_STYLE}>
                  {!noticeSeen && (
                    <div className="mx-3 mt-2 flex items-start gap-2 rounded-lg bg-[#FFEECD] px-3 py-2 text-[11.5px] leading-snug text-[#54656F] shadow-sm">
                      <Lock size={12} className="mt-0.5 flex-shrink-0" />
                      <p className="flex-1">
                        We remember these chats on this device so you don&apos;t have to repeat yourself. No account
                        needed. Use the bin icon above to delete them any time.
                      </p>
                      <button onClick={dismissNotice} aria-label="Dismiss" className="flex-shrink-0 hover:text-[#111B21]">
                        <X size={12} />
                      </button>
                    </div>
                  )}
                  <MessageList messages={messages} isLoading={isThreadLoading} />
                  <QuickReplies show={showQuickReplies} onSelect={handleSendMessage} />
                </div>

                <AnimatePresence>
                  {voice.isRecording && voice.transcript && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="px-4 py-2 bg-red-50 border-t border-red-100"
                    >
                      <p className="text-xs text-red-600 italic">🎤 {voice.transcript}...</p>
                    </motion.div>
                  )}
                </AnimatePresence>

                {inputMode === 'voice' && voice.isSupported ? (
                  <div className="flex items-center justify-center gap-3 py-3 bg-[#F0F2F5] rounded-b-2xl">
                    <VoiceRecorder
                      onTranscript={handleVoiceTranscript}
                      isSupported={voice.isSupported}
                      isRecording={voice.isRecording}
                      transcript={voice.transcript}
                      onStart={voice.beginTurn}
                      onStop={voice.endSession}
                    />
                    <VoiceControls
                      autoSpeak={voice.autoSpeak}
                      volume={voice.volume}
                      rate={voice.rate}
                      onAutoSpeakChange={voice.setAutoSpeak}
                      onVolumeChange={voice.setVolume}
                      onRateChange={voice.setRate}
                      isSupported={voice.isSupported}
                    />
                  </div>
                ) : (
                  <MessageInput
                    onSend={handleSendMessage}
                    isLoading={isLoading}
                    placeholder={`Message ${currentAgentInfo.name}`}
                    onFilesSelected={uploadMultiple}
                    onVoiceMode={voice.isSupported ? () => setInputMode('voice') : undefined}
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