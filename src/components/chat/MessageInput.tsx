'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import {
  Send, Mic, Paperclip, Camera, FileText, ClipboardList,
  Table, Image as ImageIcon, FolderOpen,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils/cn';

interface MessageInputProps {
  onSend: (message: string) => void;
  isLoading: boolean;
  placeholder?: string;
  onFilesSelected?: (files: File[]) => void;
  onVoiceMode?: () => void;
  onOpenCamera?: () => void;
}

type AttachOption =
  | { kind: 'file'; icon: typeof FileText; label: string; color: string; accept: string }
  | { kind: 'camera'; icon: typeof FileText; label: string; color: string };

const ATTACHMENT_OPTIONS: AttachOption[] = [
  { kind: 'file', icon: ImageIcon, label: 'Photos', color: '#AC44CF', accept: 'image/jpeg,image/png,image/webp' },
  // { kind: 'camera', icon: Camera, label: 'Camera', color: '#D3396D' },
  { kind: 'file', icon: FileText, label: 'Project brief', color: '#5157AE', accept: '.pdf,.doc,.docx' },
  { kind: 'file', icon: ClipboardList, label: 'Requirements', color: '#7F66FF', accept: '.pdf,.doc,.docx' },
  { kind: 'file', icon: Table, label: 'Data / report', color: '#1FA855', accept: '.csv,.xls,.xlsx' },
  { kind: 'file', icon: FolderOpen, label: 'System docs', color: '#F96533', accept: '.pdf,.doc,.docx,.txt,.md' },
];

export function MessageInput({
  onSend,
  isLoading,
  placeholder = 'Message',
  onFilesSelected,
  onVoiceMode,
  onOpenCamera,
}: MessageInputProps) {
  const [value, setValue] = useState('');
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showAttachMenu) return;
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setShowAttachMenu(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [showAttachMenu]);

  const handleSend = useCallback(() => {
    const trimmed = value.trim();
    if (!trimmed || isLoading) return;
    onSend(trimmed);
    setValue('');
    if (textareaRef.current) textareaRef.current.style.height = '24px';
  }, [value, isLoading, onSend]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setValue(e.target.value);
    const t = e.target;
    t.style.height = '24px';
    t.style.height = `${Math.min(Math.max(t.scrollHeight, 24), 120)}px`;
  };

  const openPickerFor = (accept: string) => {
    setShowAttachMenu(false);
    const input = fileInputRef.current;
    if (!input) return;
    input.accept = accept;
    input.value = '';
    input.click();
  };

  const handleOption = (opt: AttachOption) => {
    if (opt.kind === 'camera') {
      setShowAttachMenu(false);
      onOpenCamera?.();
    } else {
      openPickerFor(opt.accept);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files;
    if (selected && selected.length > 0) onFilesSelected?.(Array.from(selected));
    e.target.value = '';
  };

  const hasText = value.trim().length > 0;
  const showMic = !hasText && !!onVoiceMode;

  return (
    <div className="flex items-end gap-2 px-2 py-2 bg-[#F0F2F5] rounded-b-2xl">
      <input ref={fileInputRef} type="file" multiple hidden onChange={handleFileInputChange} />

      <div className="flex flex-1 min-w-0 items-end gap-3 bg-white rounded-[22px] px-4 py-[9px]">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          rows={1}
          className="flex-1 min-w-0 bg-transparent text-[15px] text-[#111B21] placeholder-[#667781] resize-none focus:outline-none leading-6 scrollbar-thin"
          style={{ height: '24px', maxHeight: '120px' }}
        />

        <div ref={menuRef} className="relative flex-shrink-0">
          <button
            type="button"
            onClick={() => setShowAttachMenu((v) => !v)}
            className="h-6 w-6 flex items-center justify-center text-[#54656F] hover:text-[#111B21] transition-colors"
            aria-label="Attach"
            title="Attach"
          >
            <Paperclip size={20} className="-rotate-45" />
          </button>

          <AnimatePresence>
            {showAttachMenu && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 8 }}
                transition={{ duration: 0.15 }}
                className="absolute bottom-full right-0 mb-4 w-[264px] origin-bottom-right bg-white rounded-2xl shadow-xl border border-gray-100 p-4 grid grid-cols-3 gap-y-4 z-20"
              >
                {ATTACHMENT_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => handleOption(opt)}
                      className="flex flex-col items-center gap-1.5 group"
                    >
                      <span
                        className="w-12 h-12 rounded-full flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform"
                        style={{ backgroundColor: opt.color }}
                      >
                        <Icon size={22} />
                      </span>
                      <span className="text-[11px] text-[#54656F] text-center leading-tight">{opt.label}</span>
                    </button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button
          type="button"
          onClick={() => onOpenCamera?.()}
          className="h-6 w-6 flex-shrink-0 flex items-center justify-center text-[#54656F] hover:text-[#111B21] transition-colors"
          aria-label="Take a photo"
          title="Take a photo"
        >
          <Camera size={20} />
        </button>
      </div>

      <button
        type="button"
        onClick={showMic ? onVoiceMode : handleSend}
        disabled={!showMic && (!hasText || isLoading)}
        className={cn(
          'w-[42px] h-[42px] flex-shrink-0 rounded-full bg-[#00A884] text-white flex items-center justify-center transition-colors',
          'hover:bg-[#008F72] disabled:opacity-60 disabled:cursor-not-allowed'
        )}
        aria-label={showMic ? 'Switch to voice' : 'Send message'}
      >
        {showMic ? <Mic size={20} /> : <Send size={19} className="ml-0.5" />}
      </button>
    </div>
  );
}