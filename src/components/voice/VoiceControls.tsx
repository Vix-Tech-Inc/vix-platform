'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings2, Volume2, Gauge, Mic, X } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

interface VoiceControlsProps {
  autoSpeak: boolean;
  volume: number;
  rate: number;
  onAutoSpeakChange: (value: boolean) => void;
  onVolumeChange: (value: number) => void;
  onRateChange: (value: number) => void;
  isSupported: boolean;
}

export function VoiceControls({
  autoSpeak, volume, rate,
  onAutoSpeakChange, onVolumeChange, onRateChange, isSupported,
}: VoiceControlsProps) {
  const [isOpen, setIsOpen] = useState(false);
  if (!isSupported) return null;

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'p-1.5 rounded-lg transition-colors',
          isOpen ? 'bg-primary/10 text-primary' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
        )}
        title="Voice settings"
      >
        <Settings2 size={14} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 5 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 5 }}
            className="absolute bottom-full right-0 mb-2 w-64 bg-white rounded-xl border border-gray-200 shadow-xl p-4 z-10"
          >
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-semibold text-gray-700">Voice Settings</h4>
              <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={12} />
              </button>
            </div>

            {/* AI Team */}
            <div className="mb-3 p-2.5 rounded-lg bg-gray-50 border border-gray-100 space-y-2">
              <p className="text-xs font-medium text-gray-600">VIX AI Team</p>
              <div className="flex items-start gap-2">
                <span className="mt-0.5 w-2 h-2 rounded-full bg-primary flex-shrink-0" />
                <div>
                  <p className="text-xs font-medium text-gray-700">Amica</p>
                  <p className="text-xs text-gray-400">Marketing Strategist · welcomes you</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <span className="mt-0.5 w-2 h-2 rounded-full bg-purple-500 flex-shrink-0" />
                <div>
                  <p className="text-xs font-medium text-gray-700">Nex</p>
                  <p className="text-xs text-gray-400">IT Technical Ops Specialist · handles complex tech</p>
                </div>
              </div>
            </div>

            {/* Auto-speak toggle */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Volume2 size={13} className="text-gray-500" />
                <span className="text-xs text-gray-600">Auto-speak replies</span>
              </div>
              <button
                onClick={() => onAutoSpeakChange(!autoSpeak)}
                className={cn('w-8 h-4 rounded-full transition-colors relative', autoSpeak ? 'bg-primary' : 'bg-gray-200')}
              >
                <span className={cn(
                  'absolute top-0.5 w-3 h-3 rounded-full bg-white shadow transition-transform',
                  autoSpeak ? 'translate-x-4' : 'translate-x-0.5'
                )} />
              </button>
            </div>

            {/* Speed */}
            <div className="mb-3">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <Gauge size={13} className="text-gray-500" />
                  <span className="text-xs text-gray-600">Speed</span>
                </div>
                <span className="text-xs text-gray-400">{rate}x</span>
              </div>
              <input
                type="range" min={0.5} max={2} step={0.25} value={rate}
                onChange={(e) => onRateChange(parseFloat(e.target.value))}
                className="w-full h-1 rounded-full accent-primary cursor-pointer"
              />
              <div className="flex justify-between text-xs text-gray-400 mt-1">
                <span>0.5x</span><span>2x</span>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
              <Mic size={13} className="text-emerald-500" />
              <span className="text-xs text-gray-500">Voice input: Browser STT</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}