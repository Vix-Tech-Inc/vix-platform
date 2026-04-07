import { NextRequest, NextResponse } from 'next/server';
import { validateFile } from '@/lib/utils/file-processor';
import { v4 as uuidv4 } from 'uuid';

export const config = {
  api: { bodyParser: false },
};

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    // Validate file
    const validation = validateFile(file, 50);
    if (!validation.valid) {
      return NextResponse.json(
        { error: validation.error },
        { status: 400 }
      );
    }

    // Generate unique ID
    const fileId = uuidv4();
    const ext = file.name.split('.').pop()?.toLowerCase();

    // Convert to buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // For now store in memory (in production use S3)
    // We pass the buffer directly to processing
    return NextResponse.json({
      success: true,
      fileId,
      fileName: file.name,
      fileSize: file.size,
      mimeType: file.type,
      ext,
      // Pass buffer as base64 for processing
      data: buffer.toString('base64'),
    });

  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: 'Upload failed. Please try again.' },
      { status: 500 }
    );
  }
}