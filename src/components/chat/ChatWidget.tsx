'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageCircle,
  X,
  Minimize2,
  Maximize2,
  RefreshCw,
  Bot,
} from 'lucide-react';
import { useChat } from '@/lib/hooks/useChat';
import { MessageList } from './MessageList';
import { MessageInput } from './MessageInput';
import { QuickReplies } from './QuickReplies';
import { cn } from '@/lib/utils/cn';

export function ChatWidget() {
  const { messages, isLoading, sendMessage, clearMessages } = useChat();
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);

  const showQuickReplies = messages.length <= 1;

  return (
    <>
      {/* Floating Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            onClick={() => setIsOpen(true)}
            className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-primary text-white shadow-lg shadow-primary/30 hover:shadow-xl hover:shadow-primary/40 transition-shadow flex items-center justify-center group"
            aria-label="Open chat"
          >
            <MessageCircle
              size={24}
              className="group-hover:scale-110 transition-transform"
            />
            {/* Notification dot */}
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white flex items-center justify-center">
              <span className="w-2 h-2 bg-emerald-300 rounded-full animate-ping" />
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2 }}
            className={cn(
              'fixed bottom-6 right-6 z-50',
              'w-[380px] bg-white rounded-2xl shadow-2xl border border-gray-100',
              'flex flex-col',
              isMinimized ? 'h-auto' : 'h-[580px]'
            )}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 bg-primary rounded-t-2xl">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
                  <Bot size={18} className="text-white" />
                </div>
                <div>
                  <h3 className="text-white font-semibold text-sm leading-none">
                    Vix AI Assistant
                  </h3>
                  <p className="text-blue-100 text-xs mt-0.5 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
                    Online · VIX Technologies
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={clearMessages}
                  className="p-1.5 text-blue-200 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                  title="Clear conversation"
                >
                  <RefreshCw size={14} />
                </button>
                <button
                  onClick={() => setIsMinimized(!isMinimized)}
                  className="p-1.5 text-blue-200 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                  title={isMinimized ? 'Maximize' : 'Minimize'}
                >
                  {isMinimized ? (
                    <Maximize2 size={14} />
                  ) : (
                    <Minimize2 size={14} />
                  )}
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 text-blue-200 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                  title="Close chat"
                >
                  <X size={14} />
                </button>
              </div>
            </div>

            {/* Body */}
            {!isMinimized && (
              <>
                {/* Quick Replies */}
                <QuickReplies
                  show={showQuickReplies}
                  onSelect={sendMessage}
                />

                {/* Messages */}
                <MessageList
                  messages={messages}
                  isLoading={isLoading}
                />

                {/* Input */}
                <MessageInput
                  onSend={sendMessage}
                  isLoading={isLoading}
                />
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}