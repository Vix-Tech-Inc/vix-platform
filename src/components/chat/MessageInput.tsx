'use client';

import { useState, useRef, useCallback } from 'react';
import { Send, Paperclip, Mic } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

interface MessageInputProps {
  onSend: (message: string) => void;
  isLoading: boolean;
  placeholder?: string;
  embedded?: boolean; 
}

export function MessageInput({
  onSend,
  isLoading,
  placeholder = 'Ask about our services...',
}: MessageInputProps) {
  const [value, setValue] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = useCallback(() => {
    const trimmed = value.trim();
    if (!trimmed || isLoading) return;
    onSend(trimmed);
    setValue('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  }, [value, isLoading, onSend]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setValue(e.target.value);
    // Auto-resize
    const textarea = e.target;
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(textarea.scrollHeight, 120)}px`;
  };

  return (
    <div className="p-3 border-t border-gray-100 bg-white rounded-b-2xl">
      <div className="flex items-end gap-2 bg-gray-50 rounded-xl border border-gray-200 p-2">
        {/* Attachment button */}
        <button
          className="p-1.5 text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0"
          title="Attach file (coming soon)"
          disabled
        >
          <Paperclip size={16} />
        </button>

        {/* Textarea */}
        <textarea
          ref={textareaRef}
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          rows={1}
          className="flex-1 bg-transparent text-sm text-gray-800 placeholder-gray-400 resize-none focus:outline-none leading-relaxed py-1 scrollbar-thin"
          style={{ maxHeight: '120px' }}
          disabled={isLoading}
        />

        {/* Voice button */}
        <button
          className="p-1.5 text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0"
          title="Voice input (coming soon)"
          disabled
        >
          <Mic size={16} />
        </button>

        {/* Send button */}
        <button
          onClick={handleSend}
          disabled={!value.trim() || isLoading}
          className={cn(
            'p-2 rounded-lg transition-all duration-200 flex-shrink-0',
            value.trim() && !isLoading
              ? 'bg-primary text-white hover:bg-primary-600 shadow-sm'
              : 'bg-gray-200 text-gray-400 cursor-not-allowed'
          )}
          aria-label="Send message"
        >
          <Send size={15} />
        </button>
      </div>
      <p className="text-xs text-gray-400 text-center mt-2">
        Press Enter to send · Shift+Enter for new line
      </p>
    </div>
  );
}