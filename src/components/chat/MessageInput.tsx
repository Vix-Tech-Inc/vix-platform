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
  onVoiceMode?: () => void; // when provided, an empty box shows a mic that switches to voice
}

// Each option sets the picker's `accept` filter and opens the file explorer directly.
const ATTACHMENT_OPTIONS = [
  { icon: FileText, label: 'Project brief', color: '#5157AE', accept: '.pdf,.doc,.docx' },
  { icon: ClipboardList, label: 'Requirements', color: '#AC44CF', accept: '.pdf,.doc,.docx' },
  { icon: Table, label: 'Data / report', color: '#1FA855', accept: '.csv,.xls,.xlsx' },
  { icon: ImageIcon, label: 'Screenshot', color: '#D3396D', accept: 'image/*' },
  { icon: FolderOpen, label: 'System docs', color: '#F96533', accept: '.pdf,.doc,.docx,.txt,.md' },
];

export function MessageInput({
  onSend,
  isLoading,
  placeholder = 'Message',
  onFilesSelected,
  onVoiceMode,
}: MessageInputProps) {
  const [value, setValue] = useState('');
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close the attach menu when clicking anywhere else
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
    t.style.height = `${Math.min(Math.max(t.scrollHeight, 24), 120)}px`; // grows to 120px, then scrolls
  };

  const openPickerFor = (accept: string) => {
    setShowAttachMenu(false);
    const input = fileInputRef.current;
    if (!input) return;
    input.accept = accept;
    input.value = '';
    input.click();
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

      {/* Input pill */}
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

        {/* Paperclip + menu */}
        <div ref={menuRef} className="relative flex-shrink-0">
          <button
            type="button"
            onClick={() => setShowAttachMenu((v) => !v)}
            className="h-6 w-6 flex items-center justify-center text-[#54656F] hover:text-[#111B21] transition-colors"
            aria-label="Attach file"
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
                {ATTACHMENT_OPTIONS.map(({ icon: Icon, label, color, accept }) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => openPickerFor(accept)}
                    className="flex flex-col items-center gap-1.5 group"
                  >
                    <span
                      className="w-12 h-12 rounded-full flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform"
                      style={{ backgroundColor: color }}
                    >
                      <Icon size={22} />
                    </span>
                    <span className="text-[11px] text-[#54656F] text-center leading-tight">{label}</span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Camera / photo — opens the image picker directly */}
        <button
          type="button"
          onClick={() => openPickerFor('image/*')}
          className="h-6 w-6 flex-shrink-0 flex items-center justify-center text-[#54656F] hover:text-[#111B21] transition-colors"
          aria-label="Send a photo"
          title="Photo"
        >
          <Camera size={20} />
        </button>
      </div>

      {/* Mic (empty box) or Send (has text) */}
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