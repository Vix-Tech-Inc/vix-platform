'use client';

import dynamic from 'next/dynamic';

const VoiceWidget = dynamic(
  () => import('@/components/voice/VoiceWidget').then((m) => ({ default: m.VoiceWidget })),
  { ssr: false }
);

const ChatWidget = dynamic(
  () => import('@/components/chat/ChatWidget').then((m) => ({ default: m.ChatWidget })),
  { ssr: false }
);

export function Widgets() {
  return (
    <>
      <VoiceWidget />
      <ChatWidget />
    </>
  );
}