'use client';

import { motion } from 'framer-motion';
import { Square } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

interface VoicePlayerProps {
  isSpeaking: boolean;
  voiceType?: 'welcome' | 'technical';
  onStop: () => void;
  className?: string;
}

export function VoicePlayer({
  isSpeaking, voiceType = 'welcome', onStop, className,
}: VoicePlayerProps) {
  if (!isSpeaking) return null;

  const isAmica = voiceType === 'welcome';

  return (
    <motion.div
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 5 }}
      className={cn(
        'flex items-center gap-2 px-3 py-1.5 rounded-full text-xs',
        isAmica
          ? 'bg-primary/10 border border-primary/20 text-primary'
          : 'bg-purple-500/10 border border-purple-500/20 text-purple-600',
        className
      )}
    >
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 3, 2].map((h, i) => (
          <motion.div
            key={i}
            className={cn('w-0.5 rounded-full', isAmica ? 'bg-primary' : 'bg-purple-500')}
            style={{ height: `${h * 3}px` }}
            animate={{ scaleY: [1, 1.8, 1] }}
            transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.08 }}
          />
        ))}
      </div>
      <span className="font-medium">
        {isAmica ? 'Amica speaking...' : 'Nex speaking...'}
      </span>
      <button onClick={onStop} className="p-0.5 hover:text-red-500 transition-colors" title="Stop">
        <Square size={10} />
      </button>
    </motion.div>
  );
}