'use client';

import { AGENTS, type AgentType } from '@/lib/api/voice-provider';
import { THREAD_IDS, type Thread, type ThreadId } from '@/lib/stores/chatStore';
import { cn } from '@/lib/utils/cn';

export const AGENT_COLORS: Record<AgentType, string> = {
  amica: '#00A884',
  nex: '#5B5FC7',
};

function previewOf(thread: Thread): string {
  const last = thread.messages[thread.messages.length - 1];
  if (!last) return 'No messages yet';
  if (last.isTyping) return 'typing...';
  if (last.attachment) return `📎 ${last.attachment.name}`;
  const text = last.content.replace(/\s+/g, ' ').trim();
  return last.role === 'user' ? `You: ${text}` : text;
}

function timeOf(thread: Thread): string {
  const last = thread.messages[thread.messages.length - 1];
  if (!last) return '';
  const d = new Date(last.timestamp);
  return d.toDateString() === new Date().toDateString()
    ? d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : d.toLocaleDateString([], { day: 'numeric', month: 'short' });
}

interface ChatListProps {
  threads: Record<ThreadId, Thread>;
  activeThread: ThreadId;
  onOpen: (id: ThreadId) => void;
}

export function ChatList({ threads, activeThread, onOpen }: ChatListProps) {
  // Nex's chat only appears once Amica has brought him in
  const visible = THREAD_IDS.filter((id) => id === 'amica' || threads[id].messages.length > 0);

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-white">
      {visible.map((id) => {
        const thread = threads[id];
        const agent = AGENTS[id];
        return (
          <button
            key={id}
            type="button"
            onClick={() => onOpen(id)}
            className={cn(
              'w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-[#F5F6F6] transition-colors',
              id === activeThread && 'bg-[#F0F2F5]'
            )}
          >
            <span
              className="w-12 h-12 rounded-full flex items-center justify-center text-white text-lg font-semibold flex-shrink-0"
              style={{ backgroundColor: AGENT_COLORS[id] }}
            >
              {agent.name.charAt(0)}
            </span>
            <span className="flex-1 min-w-0 border-b border-[#E9EDEF] pb-3 -mb-3">
              <span className="flex items-baseline justify-between gap-2">
                <span className="text-[16px] font-medium text-[#111B21] truncate">
                  {agent.name}
                  <span className="ml-2 text-[11px] font-normal text-[#667781]">{agent.title}</span>
                </span>
                <span className={cn('text-[11px] flex-shrink-0', thread.unread > 0 ? 'text-[#00A884] font-medium' : 'text-[#667781]')}>
                  {timeOf(thread)}
                </span>
              </span>
              <span className="flex items-center justify-between gap-2 mt-0.5">
                <span className="text-[13.5px] text-[#667781] truncate">{previewOf(thread)}</span>
                {thread.unread > 0 && (
                  <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#00A884] text-white text-[11px] font-medium flex items-center justify-center flex-shrink-0">
                    {thread.unread}
                  </span>
                )}
              </span>
            </span>
          </button>
        );
      })}

      <p className="px-4 py-4 text-[11.5px] leading-snug text-[#667781]">
        Each specialist keeps their own conversation. Ask Amica about Vix, services, pricing and
        payments, and Nex for the technical side.
      </p>
    </div>
  );
}