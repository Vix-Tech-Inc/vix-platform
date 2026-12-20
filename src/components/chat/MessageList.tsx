'use client';

import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check, CheckCheck, AlertCircle, FileText, Image as ImageIcon, Table, File as FileIcon, Loader2, CheckCircle2,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { formatFileSize } from '@/lib/utils/file-processor';
import type { ChatMessage, FileAttachment } from '@/lib/stores/chatStore';

interface MessageListProps {
  messages: ChatMessage[];
  isLoading: boolean;
  agentName: string;
  agentAvatar?: React.ReactNode;
}

function MessageTicks({ status }: { status?: ChatMessage['status'] }) {
  if (!status || status === 'sending') return <Check size={13} className="text-white/50" />;
  if (status === 'delivered') return <CheckCheck size={13} className="text-white/50" />;
  if (status === 'read') return <CheckCheck size={13} className="text-emerald-300" />;
  if (status === 'error') return <AlertCircle size={13} className="text-red-300" />;
  return null;
}

function getAttachmentIcon(type: string) {
  switch (type) {
    case 'pdf':
    case 'doc':
    case 'docx':
    case 'txt':
    case 'md':
      return FileText;
    case 'xls':
    case 'xlsx':
    case 'csv':
      return Table;
    case 'jpg':
    case 'jpeg':
    case 'png':
    case 'webp':
      return ImageIcon;
    default:
      return FileIcon;
  }
}

function AttachmentChip({ attachment, onDark }: { attachment: FileAttachment; onDark: boolean }) {
  const Icon = getAttachmentIcon(attachment.type);
  return (
    <div className="flex items-center gap-2.5 min-w-[180px]">
      <div className={cn('w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0', onDark ? 'bg-white/20' : 'bg-gray-200')}>
        <Icon size={16} className={onDark ? 'text-white' : 'text-gray-600'} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium truncate">{attachment.name}</p>
        <div className="flex items-center gap-1.5 mt-0.5">
          <span className="text-[10px] opacity-70">{formatFileSize(attachment.size)}</span>
          {(attachment.status === 'uploading' || attachment.status === 'processing') && (
            <span className="flex items-center gap-1 text-[10px] opacity-80">
              <Loader2 size={10} className="animate-spin" />
              {attachment.status === 'uploading' ? 'Sending...' : 'Analyzing...'}
            </span>
          )}
          {attachment.status === 'ready' && (
            <span className="flex items-center gap-1 text-[10px] text-emerald-400">
              <CheckCircle2 size={10} />
              Analyzed
            </span>
          )}
          {attachment.status === 'error' && <span className="text-[10px] text-red-300">Failed</span>}
        </div>
      </div>
    </div>
  );
}

export function MessageList({ messages, isLoading, agentName, agentAvatar }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin">
      <AnimatePresence initial={false}>
        {messages.map((message) => {
          const isUser = message.role === 'user';
          return (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className={cn('flex items-end gap-2', isUser && 'flex-row-reverse')}
            >
              {!isUser && (agentAvatar ?? null)}

              <div
                className={cn(
                  'max-w-[78%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed',
                  isUser ? 'bg-primary text-white rounded-br-sm' : 'bg-gray-100 text-gray-800 rounded-bl-sm'
                )}
              >
                {message.attachment ? (
                  <AttachmentChip attachment={message.attachment} onDark={isUser} />
                ) : message.isTyping ? (
                  <div className="flex gap-1 items-center h-4 px-1">
                    {[0, 1, 2].map((i) => (
                      <motion.div
                        key={i}
                        className="w-2 h-2 rounded-full bg-gray-400"
                        animate={{ y: [0, -4, 0] }}
                        transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
                      />
                    ))}
                  </div>
                ) : (
                  message.content
                )}

                {!message.isTyping && (
                  <div className={cn('flex items-center gap-1 text-[10px] mt-1 opacity-70', isUser ? 'justify-end' : 'justify-start')}>
                    <span>{message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    {isUser && <MessageTicks status={message.status} />}
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
      <div ref={bottomRef} />
    </div>
  );
}