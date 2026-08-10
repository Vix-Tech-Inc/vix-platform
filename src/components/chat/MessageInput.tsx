'use client';

import { useState, useRef, useCallback } from 'react';
import { Send, Plus, FileText, Image as ImageIcon, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils/cn';

interface MessageInputProps {
  onSend: (message: string) => void;
  isLoading: boolean;
  placeholder?: string;
  embedded?: boolean;
  onOpenUpload?: () => void; // opens the FileUpload panel from ChatWidget
}

const ATTACHMENT_OPTIONS = [
  { icon: FileText, label: 'Project brief / RFP' },
  { icon: FileText, label: 'Business requirements doc' },
  { icon: FileText, label: 'Data sample / report' },
  { icon: ImageIcon, label: 'Screenshot / mockup' },
  { icon: FileText, label: 'System documentation' },
];

export function MessageInput({
  onSend,
  isLoading,
  placeholder = 'Message Amica...',
  embedded = false,
  onOpenUpload,
}: MessageInputProps) {
  const [value, setValue] = useState('');
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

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
    // Slim single-line default (~36px), grows to a max, then scrolls
    textarea.style.height = `${Math.min(Math.max(textarea.scrollHeight, 36), 120)}px`;
  };

  const attachButton = (
    <div className="relative flex-shrink-0">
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
            {ATTACHMENT_OPTIONS.map(({ icon: Icon, label }) => (
              <button
                key={label}
                onClick={() => {
                  setShowAttachMenu(false);
                  onOpenUpload?.();
                }}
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
        value.trim() && !isLoading
          ? 'bg-primary text-white hover:bg-primary-600 shadow-sm'
          : 'bg-gray-200 text-gray-400 cursor-not-allowed'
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