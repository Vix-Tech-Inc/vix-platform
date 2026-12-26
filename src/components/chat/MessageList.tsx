'use client';

import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check, CheckCheck, AlertCircle, FileText, Image as ImageIcon,
  Table, File as FileIcon, Loader2, CheckCircle2,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { formatFileSize } from '@/lib/utils/file-processor';
import type { ChatMessage, FileAttachment } from '@/lib/stores/chatStore';

interface MessageListProps {
  messages: ChatMessage[];
  isLoading: boolean;
}

// ── Lightweight formatting for assistant replies: **bold**, "-" lists, "1." lists ──
type Block = { type: 'p'; text: string } | { type: 'ul' | 'ol'; items: string[] };

function parseBlocks(content: string): Block[] {
  const blocks: Block[] = [];
  let paragraph: string[] = [];
  const flush = () => {
    if (paragraph.length) {
      blocks.push({ type: 'p', text: paragraph.join('\n') });
      paragraph = [];
    }
  };

  for (const rawLine of content.replace(/\r/g, '').split('\n')) {
    const line = rawLine.trimEnd();
    const bullet = line.match(/^\s*[-*•]\s+(.*)$/);
    const numbered = line.match(/^\s*\d+[.)]\s+(.*)$/);
    const heading = line.match(/^\s*#{1,6}\s+(.*)$/);

    if (bullet || numbered) {
      flush();
      const type: 'ul' | 'ol' = bullet ? 'ul' : 'ol';
      const item = (bullet ?? numbered)![1];
      const last = blocks[blocks.length - 1];
      if (last && last.type !== 'p' && last.type === type) last.items.push(item);
      else blocks.push({ type, items: [item] });
    } else if (line.trim() === '') {
      flush();
    } else {
      paragraph.push(heading ? `**${heading[1].replace(/\*+/g, '')}**` : line);
    }
  }
  flush();
  return blocks.length ? blocks : [{ type: 'p', text: content }];
}

function Inline({ text }: { text: string }) {
  let t = text;
  // While a reply is still streaming, an unfinished "**" would show as raw asterisks: hide it
  if ((t.match(/\*\*/g) ?? []).length % 2 === 1) {
    const i = t.lastIndexOf('**');
    t = t.slice(0, i) + t.slice(i + 2);
  }
  const parts = t.split(/(\*\*[^*\n]+\*\*)/g);
  return (
    <>
      {parts.map((part, i) =>
        part.length > 4 && part.startsWith('**') && part.endsWith('**') ? (
          <strong key={i} className="font-semibold">
            {part.slice(2, -2)}
          </strong>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

function FormattedBlocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="space-y-1.5 break-words">
      {blocks.map((b, i) => {
        if (b.type === 'p') {
          return (
            <p key={i} className="whitespace-pre-wrap">
              <Inline text={b.text} />
            </p>
          );
        }
        const Tag = b.type === 'ul' ? 'ul' : 'ol';
        return (
          <Tag key={i} className={cn('pl-5 space-y-0.5', b.type === 'ul' ? 'list-disc' : 'list-decimal')}>
            {b.items.map((item, j) => (
              <li key={j}>
                <Inline text={item} />
              </li>
            ))}
          </Tag>
        );
      })}
    </div>
  );
}

// ── Ticks: gray single = sent, gray double = delivered, blue double = read ──
function MessageTicks({ status }: { status?: ChatMessage['status'] }) {
  if (!status || status === 'sending') return <Check size={16} className="text-[#8696A0]" />;
  if (status === 'delivered') return <CheckCheck size={16} className="text-[#8696A0]" />;
  if (status === 'read') return <CheckCheck size={16} className="text-[#53BDEB]" />;
  if (status === 'error') return <AlertCircle size={15} className="text-red-500" />;
  return null;
}

function MessageMeta({ message, isUser }: { message: ChatMessage; isUser: boolean }) {
  return (
    <span className="flex items-center gap-0.5 text-[11px] leading-none text-[#667781] select-none">
      {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
      {isUser && <MessageTicks status={message.status} />}
    </span>
  );
}

function getAttachmentMeta(type: string) {
  switch (type) {
    case 'pdf': return { Icon: FileText, color: '#E53935' };
    case 'doc':
    case 'docx':
    case 'txt':
    case 'md': return { Icon: FileText, color: '#2B7CD3' };
    case 'xls':
    case 'xlsx':
    case 'csv': return { Icon: Table, color: '#1FA855' };
    case 'jpg':
    case 'jpeg':
    case 'png':
    case 'webp': return { Icon: ImageIcon, color: '#AC44CF' };
    default: return { Icon: FileIcon, color: '#667781' };
  }
}

function AttachmentChip({ attachment }: { attachment: FileAttachment }) {
  const { Icon, color } = getAttachmentMeta(attachment.type);
  return (
    <div className="flex items-center gap-2.5 min-w-[210px] rounded-md bg-black/[0.06] p-2">
      <div
        className="w-10 h-10 rounded-md flex items-center justify-center flex-shrink-0"
        style={{ backgroundColor: `${color}1A` }}
      >
        <Icon size={20} style={{ color }} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-medium text-[#111B21] truncate">{attachment.name}</p>
        <div className="flex items-center gap-1.5 mt-0.5 text-[11px] text-[#667781]">
          <span>{formatFileSize(attachment.size)}</span>
          {(attachment.status === 'uploading' || attachment.status === 'processing') && (
            <span className="flex items-center gap-1">
              <Loader2 size={11} className="animate-spin" />
              {attachment.status === 'uploading' ? 'Sending...' : 'Analyzing...'}
            </span>
          )}
          {attachment.status === 'ready' && (
            <span className="flex items-center gap-1 text-[#008069]">
              <CheckCircle2 size={11} /> Analyzed
            </span>
          )}
          {attachment.status === 'error' && <span className="text-red-600">Failed</span>}
        </div>
      </div>
    </div>
  );
}

function dayLabel(d: Date) {
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' });
}

export function MessageList({ messages, isLoading }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: isLoading ? 'auto' : 'smooth' });
  }, [messages, isLoading]);

  return (
    <div className="flex-1 overflow-y-auto px-4 py-3 scrollbar-thin">
      <AnimatePresence initial={false}>
        {messages.map((message, i) => {
          const isUser = message.role === 'user';
          const prev = messages[i - 1];
          const ts = new Date(message.timestamp);
          const showDay = !prev || new Date(prev.timestamp).toDateString() !== ts.toDateString();
          const showTail = !prev || prev.role !== message.role || showDay;

          const blocks =
            !isUser && !message.attachment && !message.isTyping ? parseBlocks(message.content) : null;
          const simpleText =
            blocks && blocks.length === 1 && blocks[0].type === 'p' ? blocks[0].text : null;
          const formatted = blocks !== null && simpleText === null;

          return (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
            >
              {showDay && (
                <div className="flex justify-center my-2">
                  <span className="px-3 py-1 rounded-lg bg-white/90 text-[11px] font-medium text-[#54656F] shadow-sm uppercase tracking-wide">
                    {dayLabel(ts)}
                  </span>
                </div>
              )}

              <div className={cn('flex', isUser ? 'justify-end' : 'justify-start', showTail ? 'mt-2' : 'mt-0.5')}>
                <div
                  className={cn(
                    'relative flow-root max-w-[80%] px-2.5 pt-1.5 pb-1 text-[14.2px] leading-[19px] text-[#111B21] shadow-[0_1px_0.5px_rgba(11,20,26,0.13)] rounded-[7.5px]',
                    isUser ? 'bg-[#D9FDD3]' : 'bg-white',
                    showTail && (isUser ? 'rounded-tr-none' : 'rounded-tl-none')
                  )}
                >
                  {showTail && (
                    <span
                      aria-hidden
                      className={cn('absolute top-0 w-2 h-[13px]', isUser ? '-right-2 bg-[#D9FDD3]' : '-left-2 bg-white')}
                      style={{
                        clipPath: isUser ? 'polygon(0 0, 100% 0, 0 100%)' : 'polygon(0 0, 100% 0, 100% 100%)',
                      }}
                    />
                  )}

                  {message.attachment ? (
                    <>
                      <AttachmentChip attachment={message.attachment} />
                      <div className="flex justify-end mt-1">
                        <MessageMeta message={message} isUser={isUser} />
                      </div>
                    </>
                  ) : message.isTyping ? (
                    <div className="flex gap-1 items-center h-[19px] px-1 py-0.5">
                      {[0, 1, 2].map((d) => (
                        <motion.span
                          key={d}
                          className="w-[7px] h-[7px] rounded-full bg-[#8696A0]"
                          animate={{ y: [0, -4, 0], opacity: [0.5, 1, 0.5] }}
                          transition={{ duration: 0.7, repeat: Infinity, delay: d * 0.15 }}
                        />
                      ))}
                    </div>
                  ) : formatted && blocks ? (
                    <>
                      <FormattedBlocks blocks={blocks} />
                      <div className="flex justify-end mt-1">
                        <MessageMeta message={message} isUser={isUser} />
                      </div>
                    </>
                  ) : (
                    <>
                      <span className="whitespace-pre-wrap break-words">
                        {simpleText !== null ? <Inline text={simpleText} /> : message.content}
                      </span>
                      <span className="float-right ml-3 mt-1.5 -mb-0.5">
                        <MessageMeta message={message} isUser={isUser} />
                      </span>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
      <div ref={bottomRef} />
    </div>
  );
}