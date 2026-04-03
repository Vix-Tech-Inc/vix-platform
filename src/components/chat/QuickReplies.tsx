'use client';

import { motion } from 'framer-motion';

const quickReplies = [
  { id: '1', label: '💻 Software Dev', message: 'Tell me about your software development services' },
  { id: '2', label: '📊 Data Analytics', message: 'What data analytics solutions do you offer?' },
  { id: '3', label: '🤖 AI Solutions', message: 'How can AI help my business?' },
  { id: '4', label: '💰 Get a Quote', message: 'I need a quote for my project' },
  { id: '5', label: '📅 Book a Call', message: 'I would like to schedule a consultation' },
  { id: '6', label: '🌍 About Vix', message: 'Tell me about Vix Technologies' },
];

interface QuickRepliesProps {
  onSelect: (message: string) => void;
  show: boolean;
}

export function QuickReplies({ onSelect, show }: QuickRepliesProps) {
  if (!show) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="px-4 py-3 border-t border-gray-100"
    >
      <p className="text-xs text-gray-400 mb-2 font-medium">
        Quick questions:
      </p>
      <div className="flex flex-wrap gap-2">
        {quickReplies.map((reply) => (
          <button
            key={reply.id}
            onClick={() => onSelect(reply.message)}
            className="text-xs px-3 py-1.5 rounded-full border border-gray-200 bg-white text-gray-600 hover:border-primary hover:text-primary hover:bg-primary/5 transition-all duration-200"
          >
            {reply.label}
          </button>
        ))}
      </div>
    </motion.div>
  );
}