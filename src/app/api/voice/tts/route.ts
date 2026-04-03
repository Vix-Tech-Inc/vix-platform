import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { ElevenLabsClient } from '@elevenlabs/elevenlabs-js';

const ttsSchema = z.object({
  text: z.string().min(1).max(2000),
  voiceType: z.enum(['welcome', 'technical']).default('welcome'),
});

const elevenlabs = new ElevenLabsClient({
  apiKey: process.env.ELEVENLABS_API_KEY,
});

const VOICE_SETTINGS = {
  welcome: {
    voiceId: process.env.ELEVENLABS_VOICE_WELCOME || 'GuflK5NRKwVLKwEeBYTy',
    settings: {
      stability: 0.4,
      similarity_boost: 0.8,
      style: 0.5,
      use_speaker_boost: true,
    },
  },
  technical: {
    voiceId: process.env.ELEVENLABS_VOICE_TECHNICAL || 'pNInz6obpgDQGcFmaJgB',
    settings: {
      stability: 0.7,
      similarity_boost: 0.75,
      style: 0.2,
      use_speaker_boost: true,
    },
  },
};

function cleanText(text: string): string {
  return text
    .replace(/[*_~`#]/g, '')
    .replace(/https?:\/\/[^\s]+/g, 'link')
    .replace(/\n+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 500);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = ttsSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    }

    const { text, voiceType } = parsed.data;
    const provider = process.env.VOICE_PROVIDER || 'browser';

    if (provider === 'elevenlabs' && process.env.ELEVENLABS_API_KEY) {
      const { voiceId, settings } = VOICE_SETTINGS[voiceType];
      const spokenText = cleanText(text);

      const audioStream = await elevenlabs.textToSpeech.convert(voiceId, {
        text: spokenText,
        model_id: 'eleven_flash_v2_5',
        voice_settings: settings,
      });

      const chunks: Buffer[] = [];
      for await (const chunk of audioStream) {
        chunks.push(Buffer.from(chunk));
      }
      const audioBuffer = Buffer.concat(chunks);

      return new NextResponse(audioBuffer, {
        status: 200,
        headers: {
          'Content-Type': 'audio/mpeg',
          'Content-Length': audioBuffer.length.toString(),
          'X-Voice-Type': voiceType,
        },
      });
    }

    return NextResponse.json({ success: true, provider: 'browser', text });

  } catch (error) {
    console.error('TTS error:', error);
    return NextResponse.json(
      { error: 'TTS failed', provider: 'browser' },
      { status: 500 }
    );
  }
}