'use client';

import { motion } from 'framer-motion';

const quickReplies = [
  { id: '1', label: '💻 Software Dev', message: 'Tell me about your software development services' },
  { id: '2', label: '📊 Data Analytics', message: 'What data analytics solutions do you offer?' },
  { id: '3', label: '🤖 AI Solutions', message: 'How can AI help my business?' },
  { id: '4', label: '💰 Get a Quote', message: 'I need a quote for my project' },
  { id: '5', label: '📅 Book a Call', message: 'I would like to schedule a consultation' },
  { id: '6', label: '🌍 About Vix', message: 'Tell me about Vix Technologies' },
  { id: '7', label: '🛠 Talk to Nex', message: 'Connect me with Nex' },
  { id: '8', label: '🛠 Talk to Amica', message: 'Connect me with Amica' },
];

interface QuickRepliesProps {
  onSelect: (message: string) => void;
  show: boolean;
}

export function QuickReplies({ onSelect, show }: QuickRepliesProps) {
  if (!show) return null;

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="px-3 pb-2 pt-1">
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin">
        {quickReplies.map((reply) => (
          <button
            key={reply.id}
            onClick={() => onSelect(reply.message)}
            className="flex-shrink-0 text-[13px] font-medium px-3.5 py-1.5 rounded-full bg-white text-[#008069] border border-[#E9EDEF] shadow-sm hover:bg-[#F0F2F5] transition-colors"
          >
            {reply.label}
          </button>
        ))}
      </div>
    </motion.div>
  );
}