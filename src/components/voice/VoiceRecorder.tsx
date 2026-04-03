'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, Square } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

interface VoiceRecorderProps {
  onTranscript: (text: string) => void;
  isSupported: boolean;
  isRecording: boolean;
  transcript: string;
  onStart: (onInterim: (t: string) => void, onFinal: (t: string) => void) => void;
  onStop: () => void;
  className?: string;
}

export function VoiceRecorder({
  onTranscript, isSupported, isRecording,
  transcript, onStart, onStop, className,
}: VoiceRecorderProps) {
  const [interimText, setInterimText] = useState('');

  const handleToggle = useCallback(() => {
    if (isRecording) {
      onStop();
      setInterimText('');
    } else {
      onStart(
        (interim) => setInterimText(interim),
        (final) => { setInterimText(''); onTranscript(final); }
      );
    }
  }, [isRecording, onStart, onStop, onTranscript]);

  if (!isSupported) return null;

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <AnimatePresence>
        {interimText && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="text-xs text-gray-500 italic max-w-[160px] truncate"
          >
            {interimText}...
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        onClick={handleToggle}
        whileTap={{ scale: 0.92 }}
        className={cn(
          'relative p-2 rounded-lg transition-all duration-200',
          isRecording
            ? 'bg-red-500 text-white shadow-lg shadow-red-500/30'
            : 'text-gray-400 hover:text-primary hover:bg-primary/10'
        )}
        title={isRecording ? 'Stop recording' : 'Start voice input'}
      >
        {isRecording && (
          <motion.div
            className="absolute inset-0 rounded-lg border-2 border-red-400"
            animate={{ scale: [1, 1.3, 1], opacity: [1, 0, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
        )}
        {isRecording ? <Square size={15} /> : <Mic size={15} />}
      </motion.button>
    </div>
  );
}