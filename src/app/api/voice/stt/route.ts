import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const audioFile = formData.get('audio') as File;

    if (!audioFile) {
      return NextResponse.json(
        { error: 'No audio file provided' },
        { status: 400 }
      );
    }

    const provider = process.env.VOICE_PROVIDER || 'browser';

    if (provider === 'openai' && process.env.OPENAI_API_KEY) {
      const OpenAI = (await import('openai')).default;
      const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

      const transcription = await openai.audio.transcriptions.create({
        file: audioFile,
        model: 'whisper-1',
        language: 'en',
      });

      return NextResponse.json({
        success: true,
        text: transcription.text,
        provider: 'whisper',
      });
    }

    return NextResponse.json({
      success: true,
      text: '',
      provider: 'browser',
      message: 'Use browser STT',
    });

  } catch (error) {
    console.error('STT error:', error);
    return NextResponse.json({ error: 'STT failed' }, { status: 500 });
  }
}