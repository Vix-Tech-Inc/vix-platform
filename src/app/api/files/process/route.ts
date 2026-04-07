import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  extractTextFromFile,
  type ProcessedFile,
} from '@/lib/utils/file-processor';
import {
  analyzeFileWithAI,
  generateFileResponse,
} from '@/lib/api/file-analyzer';

const processSchema = z.object({
  fileId: z.string(),
  fileName: z.string(),
  mimeType: z.string(),
  data: z.string(), // base64
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = processSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid request' },
        { status: 400 }
      );
    }

    const { fileName, mimeType, data } = parsed.data;

    // Convert base64 back to buffer
    const buffer = Buffer.from(data, 'base64');

    // Extract text from file
    const processedFile: ProcessedFile = await extractTextFromFile(
      buffer,
      fileName,
      mimeType
    );

    // Analyze with AI
    const analysis = await analyzeFileWithAI(
      processedFile.text,
      fileName,
      processedFile.type
    );

    // Generate conversational response
    const aiResponse = await generateFileResponse(
      analysis,
      processedFile.text,
      fileName
    );

    return NextResponse.json({
      success: true,
      processedFile: {
        name: processedFile.name,
        type: processedFile.type,
        size: processedFile.size,
        pages: processedFile.pages,
        sheets: processedFile.sheets,
        wordCount: processedFile.wordCount,
        textLength: processedFile.text.length,
        preview: processedFile.text.slice(0, 500),
      },
      analysis,
      aiResponse,
    });

  } catch (error) {
    console.error('Processing error:', error);
    return NextResponse.json(
      { error: 'File processing failed.' },
      { status: 500 }
    );
  }
}