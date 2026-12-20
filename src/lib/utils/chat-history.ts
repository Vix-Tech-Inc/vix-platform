import type { ChatMessage } from '@/lib/stores/chatStore';

export const MAX_CONTEXT_MESSAGES = 20;
export const MAX_MESSAGE_CHARS = 4000; // must match the server schema

type ApiMessage = { role: 'user' | 'assistant'; content: string };

// Apology bubbles that were created without the isError flag (e.g. by the file-upload flow)
const NOISE_PATTERNS = [
  /^I'm sorry, I (?:ran into|encountered) an issue/i,
  /^I had trouble processing/i,
  /^I couldn't accept/i,
];

function toApiMessage(m: ChatMessage): ApiMessage | null {
  if (m.id === 'welcome' || m.isTyping || m.isError) return null;

  // A file bubble becomes a short note, so the model knows a file was shared and
  // the analysis that follows it still makes sense
  if (m.attachment) {
    return m.attachment.status === 'ready'
      ? { role: 'user', content: `[Uploaded file: ${m.attachment.name}]` }
      : null;
  }

  const content = m.content.trim();
  if (!content) return null;
  if (m.role === 'assistant' && NOISE_PATTERNS.some((re) => re.test(content))) return null;

  return { role: m.role, content: content.slice(0, MAX_MESSAGE_CHARS) };
}

export function buildApiMessages(history: ChatMessage[], newUserContent: string): ApiMessage[] {
  const merged: ApiMessage[] = [];

  const push = (msg: ApiMessage) => {
    const last = merged[merged.length - 1];
    if (last && last.role === msg.role) last.content += `\n\n${msg.content}`;
    else merged.push({ ...msg });
  };

  for (const m of history) {
    const api = toApiMessage(m);
    if (api) push(api);
  }
  push({ role: 'user', content: newUserContent.trim().slice(0, MAX_MESSAGE_CHARS) });

  let recent = merged.slice(-MAX_CONTEXT_MESSAGES);
  // Some providers require the conversation to start with a user turn
  while (recent.length > 1 && recent[0].role !== 'user') recent = recent.slice(1);

  return recent.map((m) => ({
    role: m.role,
    content: m.content.length > MAX_MESSAGE_CHARS ? m.content.slice(-MAX_MESSAGE_CHARS) : m.content,
  }));
}