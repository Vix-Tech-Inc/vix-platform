'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageCircle, X, Minimize2, Maximize2, RefreshCw, Bot,
  Paperclip, MessageSquare,
} from 'lucide-react';
import { useChat } from '@/lib/hooks/useChat';
import { useVoice } from '@/lib/hooks/useVoice';
import { useVoiceStore } from '@/lib/stores/voiceStore';
import {
  detectAgent, agentToVoiceType, AGENTS,
} from '@/lib/api/voice-provider';
import { MessageList } from './MessageList';
import { MessageInput } from './MessageInput';
import { QuickReplies } from './QuickReplies';
import { VoiceRecorder } from '../voice/VoiceRecorder';
import { VoicePlayer } from '../voice/VoicePlayer';
import { VoiceControls } from '../voice/VoiceControls';
import { FileUpload } from '../file/FileUpload';
import { cn } from '@/lib/utils/cn';

type ChatTab = 'chat' | 'files';

export function ChatWidget() {
  const { messages, isLoading, sendMessage, clearMessages } = useChat();
  const {
    mode, isSupported, autoSpeak, rate, transcript, isRecording,
    activeVoiceType, startListening, stopListening, speak, stopSpeaking,
    setAutoSpeak, setVolume, setRate,
  } = useVoice();

  const { activeAgent, setActiveAgent } = useVoiceStore();

  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [activeTab, setActiveTab] = useState<ChatTab>('chat');
  const isHandingOff = useRef(false);

  const showQuickReplies = messages.length <= 1 && activeTab === 'chat';
  const currentAgentInfo = AGENTS[activeAgent];
  const isNex = activeAgent === 'nex';
  const isSpeaking = mode === 'speaking';

  useEffect(() => {
    if (!autoSpeak || !isOpen) return;
    const last = messages[messages.length - 1];
    if (last?.role === 'assistant' && !isLoading) {
      speak(last.content, agentToVoiceType(activeAgent));
    }
  }, [messages, autoSpeak, isLoading, speak, activeAgent, isOpen]);

  const handleSendMessage = async (content: string) => {
    stopSpeaking();
    if (activeTab === 'files') setActiveTab('chat');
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

  return (
    <>
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            // Find the button onClick and update:
            onClick={() => {
              setIsOpen(true);
              // Track
              fetch('/api/analytics/track', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  eventType: 'engagement',
                  eventName: 'chat_opened',
                }),
              }).catch(() => { });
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
              'fixed bottom-6 right-28 z-50 w-[380px] bg-white rounded-2xl shadow-2xl border border-gray-100 flex flex-col',
              isMinimized ? 'h-auto' : 'h-[600px]'
            )}
          >
            {/* Header */}
            <div className={cn(
              'flex items-center justify-between p-4 rounded-t-2xl transition-colors duration-500',
              isNex ? 'bg-purple-600' : 'bg-primary'
            )}>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center relative">
                  <Bot size={18} className="text-white" />
                  {isRecording && (
                    <span className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-red-500 rounded-full border border-white animate-pulse" />
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-white font-semibold text-sm leading-none">{currentAgentInfo.name}</h3>
                    <span className="text-white/60 text-xs">· Vix AI</span>
                  </div>
                  <p className="text-white/70 text-xs mt-0.5 flex items-center gap-1">
                    <span className={cn(
                      'w-1.5 h-1.5 rounded-full inline-block',
                      isRecording ? 'bg-red-400 animate-pulse'
                        : isSpeaking ? 'bg-yellow-300 animate-pulse'
                          : 'bg-emerald-400'
                    )} />
                    {isRecording ? 'Listening...'
                      : isSpeaking ? `${currentAgentInfo.name} speaking...`
                        : currentAgentInfo.title}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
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
                {/* Tabs */}
                <div className="flex border-b border-gray-100">
                  <button
                    onClick={() => setActiveTab('chat')}
                    className={cn(
                      'flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-medium transition-colors',
                      activeTab === 'chat'
                        ? isNex
                          ? 'text-purple-600 border-b-2 border-purple-600'
                          : 'text-primary border-b-2 border-primary'
                        : 'text-gray-400 hover:text-gray-600'
                    )}
                  >
                    <MessageSquare size={13} />
                    Chat
                  </button>
                  <button
                    onClick={() => setActiveTab('files')}
                    className={cn(
                      'flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-medium transition-colors',
                      activeTab === 'files'
                        ? isNex
                          ? 'text-purple-600 border-b-2 border-purple-600'
                          : 'text-primary border-b-2 border-primary'
                        : 'text-gray-400 hover:text-gray-600'
                    )}
                  >
                    <Paperclip size={13} />
                    Upload Files
                  </button>
                </div>

                <AnimatePresence mode="wait">
                  {activeTab === 'chat' ? (
                    <motion.div
                      key="chat"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex flex-col flex-1 min-h-0"
                    >
                      <AnimatePresence>
                        {isSpeaking && (
                          <div className="px-4 pt-2 flex justify-center">
                            <VoicePlayer isSpeaking={isSpeaking} voiceType={activeVoiceType} onStop={stopSpeaking} />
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
                            {isSupported
                              ? '🎤 Voice · ⌨️ Type · Enter to send'
                              : '⌨️ Type your message · Enter to send'}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="files"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex-1 overflow-y-auto p-4 scrollbar-thin"
                    >
                      <div className="mb-4">
                        <h3 className="text-sm font-semibold text-gray-800 mb-1">Upload Your Documents</h3>
                        <p className="text-xs text-gray-500 leading-relaxed">
                          Share your project brief, RFP, requirements doc, or any file.
                          Our AI will read it and provide personalized recommendations instantly.
                        </p>
                      </div>

                      <FileUpload />

                      <div className="mt-4 p-3 rounded-xl bg-gray-50 border border-gray-100">
                        <p className="text-xs font-medium text-gray-600 mb-2">What you can upload:</p>
                        <ul className="space-y-1.5">
                          {[
                            '📄 Project briefs and RFPs',
                            '📊 Business requirements documents',
                            '📈 Data samples or reports',
                            '🖼️ Screenshots or mockups',
                            '📋 Existing system documentation',
                          ].map((item) => (
                            <li key={item} className="text-xs text-gray-500">{item}</li>
                          ))}
                        </ul>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}