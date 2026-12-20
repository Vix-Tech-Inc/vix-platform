'use client';

import { useState, useRef, useCallback } from 'react';
import { Send, Plus, FileText, Image as ImageIcon, Table, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils/cn';

interface MessageInputProps {
  onSend: (message: string) => void;
  isLoading: boolean;
  placeholder?: string;
  embedded?: boolean;
  onFilesSelected?: (files: File[]) => void;
}

// Each option sets the OS picker's `accept` filter directly on click —
// no intermediate panel. Browser/OS respect for `accept` is strong but
// not absolute (some pickers keep an "All Files" fallback) — a platform
// limitation, not something fixable in app code alone.
const ATTACHMENT_OPTIONS = [
  { icon: FileText, label: 'Project brief / RFP', accept: '.pdf,.doc,.docx' },
  { icon: FileText, label: 'Business requirements doc', accept: '.pdf,.doc,.docx' },
  { icon: Table, label: 'Data sample / report', accept: '.csv,.xls,.xlsx' },
  { icon: ImageIcon, label: 'Screenshot / mockup', accept: 'image/*' },
  { icon: FileText, label: 'System documentation', accept: '.pdf,.doc,.docx,.txt,.md' },
];

export function MessageInput({
  onSend,
  isLoading,
  placeholder = 'Message Amica...',
  embedded = false,
  onFilesSelected,
}: MessageInputProps) {
  const [value, setValue] = useState('');
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSend = useCallback(() => {
    const trimmed = value.trim();
    if (!trimmed || isLoading) return;
    onSend(trimmed);
    setValue('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  }, [value, isLoading, onSend]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setValue(e.target.value);
    const textarea = e.target;
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(Math.max(textarea.scrollHeight, 36), 120)}px`;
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

  const hiddenInput = (
    <input ref={fileInputRef} type="file" multiple hidden onChange={handleFileInputChange} />
  );

  const attachButton = (
    <div className="relative flex-shrink-0">
      {hiddenInput}
      <button
        onClick={() => setShowAttachMenu((v) => !v)}
        className={cn(
          'p-2 rounded-full transition-colors',
          showAttachMenu ? 'bg-primary/10 text-primary' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
        )}
        aria-label="Attach"
      >
        {showAttachMenu ? <X size={18} /> : <Plus size={18} />}
      </button>

      <AnimatePresence>
        {showAttachMenu && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            className="absolute bottom-full mb-2 left-0 w-56 bg-white rounded-xl shadow-lg border border-gray-100 p-1.5 z-10"
          >
            {ATTACHMENT_OPTIONS.map(({ icon: Icon, label, accept }) => (
              <button
                key={label}
                onClick={() => openPickerFor(accept)}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 text-xs text-gray-600 hover:bg-gray-50 rounded-lg transition-colors text-left"
              >
                <Icon size={14} className="text-primary flex-shrink-0" />
                {label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  const textarea = (
    <textarea
      ref={textareaRef}
      value={value}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      placeholder={placeholder}
      rows={1}
      className="flex-1 bg-transparent text-sm text-gray-800 placeholder-gray-400 resize-none focus:outline-none leading-6 py-1.5 scrollbar-thin min-w-0"
      style={{ height: '36px', maxHeight: '120px' }}
      disabled={isLoading}
    />
  );

  const sendButton = (
    <button
      onClick={handleSend}
      disabled={!value.trim() || isLoading}
      className={cn(
        'p-2 rounded-full transition-all duration-200 flex-shrink-0',
        value.trim() && !isLoading ? 'bg-primary text-white hover:bg-primary-600 shadow-sm' : 'bg-gray-200 text-gray-400 cursor-not-allowed'
      )}
      aria-label="Send message"
    >
      <Send size={15} />
    </button>
  );

  if (embedded) {
    return (
      <>
        {attachButton}
        {textarea}
        {sendButton}
      </>
    );
  }

  return (
    <div className="flex items-end gap-1.5 px-3 py-2 bg-white border-t border-gray-100 rounded-b-2xl">
      {attachButton}
      {textarea}
      {sendButton}
    </div>
  );
}