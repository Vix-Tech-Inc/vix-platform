// ─── File Processor ───────────────────────────────────────────
// Extracts text and data from uploaded files
// Supports: PDF, Word, Excel, Images, Text

export type ProcessedFile = {
  name: string;
  type: string;
  size: number;
  text: string;
  metadata: Record<string, boolean | string | number | undefined>;
  summary?: string;
  pages?: number;
  sheets?: string[];
  wordCount?: number;
};

export type FileAnalysis = {
  projectType: string;
  services: string[];
  requirements: string[];
  budget?: string;
  timeline?: string;
  industry?: string;
  technologies?: string[];
  keyInsights: string[];
  suggestedQuestions: string[];
  summary: string;
};

// ─── Extract text from different file types ───────────────────
export async function extractTextFromFile(
  buffer: Buffer,
  fileName: string,
  mimeType: string
): Promise<ProcessedFile> {
  const ext = fileName.split('.').pop()?.toLowerCase() || '';

  try {
    switch (ext) {
      case 'pdf':
        return await extractPDF(buffer, fileName);
      case 'doc':
      case 'docx':
        return await extractWord(buffer, fileName);
      case 'xls':
      case 'xlsx':
        return await extractExcel(buffer, fileName);
      case 'txt':
      case 'md':
      case 'csv':
        return extractPlainText(buffer, fileName);
      case 'png':
      case 'jpg':
      case 'jpeg':
      case 'webp':
        return await extractImage(buffer, fileName, mimeType);
      default:
        return extractPlainText(buffer, fileName);
    }
  } catch (error) {
    console.error(`Error extracting ${ext}:`, error);
    return {
      name: fileName,
      type: ext,
      size: buffer.length,
      text: `Could not extract text from ${fileName}. File may be corrupted or password-protected.`,
      metadata: { error: true },
    };
  }
}

// ─── PDF Extraction ───────────────────────────────────────────
async function extractPDF(
  buffer: Buffer,
  fileName: string
): Promise<ProcessedFile> {
  const { PDFParse } = await import('pdf-parse');
  const parser = new PDFParse({ data: buffer });

  try {
    const textResult = await parser.getText();
    const infoResult = await parser.getInfo({ parsePageInfo: true });

    const text = textResult.text.trim();

    return {
      name: fileName,
      type: 'pdf',
      size: buffer.length,
      text,
      pages: infoResult.total,
      wordCount: text.split(/\s+/).length,
      metadata: {
        pages: infoResult.total,
        info: infoResult.info,
        author: infoResult.info?.Author || 'Unknown',
        title: infoResult.info?.Title || fileName,
        created: infoResult.info?.CreationDate,
      },
    };
  } finally {
    await parser.destroy();
  }
}

// ─── Word Extraction ──────────────────────────────────────────
async function extractWord(
  buffer: Buffer,
  fileName: string
): Promise<ProcessedFile> {
  const mammoth = await import('mammoth');
  const result = await mammoth.extractRawText({ buffer });

  return {
    name: fileName,
    type: 'docx',
    size: buffer.length,
    text: result.value.trim(),
    wordCount: result.value.split(/\s+/).length,
    metadata: {
      messages: result.messages,
    },
  };
}

// ─── Excel Extraction ─────────────────────────────────────────
async function extractExcel(
  buffer: Buffer,
  fileName: string
): Promise<ProcessedFile> {
  const XLSX = await import('xlsx');
  const workbook = XLSX.read(buffer, { type: 'buffer' });

  const sheets: string[] = [];
  const allText: string[] = [];

  workbook.SheetNames.forEach((sheetName) => {
    sheets.push(sheetName);
    const sheet = workbook.Sheets[sheetName];
    const csv = XLSX.utils.sheet_to_csv(sheet);
    if (csv.trim()) {
      allText.push(`=== Sheet: ${sheetName} ===\n${csv}`);
    }
  });

  return {
    name: fileName,
    type: 'xlsx',
    size: buffer.length,
    text: allText.join('\n\n'),
    sheets,
    metadata: {
      sheetCount: workbook.SheetNames.length,
      sheetNames: workbook.SheetNames,
    },
  };
}

// ─── Plain Text Extraction ────────────────────────────────────
function extractPlainText(buffer: Buffer, fileName: string): ProcessedFile {
  const text = buffer.toString('utf-8');
  return {
    name: fileName,
    type: 'txt',
    size: buffer.length,
    text: text.trim(),
    wordCount: text.split(/\s+/).length,
    metadata: {},
  };
}

// ─── Image Extraction (placeholder for Vision AI) ─────────────
async function extractImage(
  buffer: Buffer,
  fileName: string,
  mimeType: string
): Promise<ProcessedFile> {
  // Convert to base64 for AI vision analysis
  const base64 = buffer.toString('base64');

  return {
    name: fileName,
    type: 'image',
    size: buffer.length,
    text: `[Image file: ${fileName}]`,
    metadata: {
      mimeType,
      base64: `data:${mimeType};base64,${base64}`,
      requiresVision: true,
    },
  };
}

// ─── Format file size ─────────────────────────────────────────
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// ─── Validate file ────────────────────────────────────────────
export function validateFile(
  file: File,
  maxSizeMB = 50
): { valid: boolean; error?: string } {
  const allowedTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/plain',
    'text/csv',
    'text/markdown',
    'image/jpeg',
    'image/png',
    'image/webp',
  ];

  const allowedExts = [
    'pdf',
    'doc',
    'docx',
    'xls',
    'xlsx',
    'txt',
    'csv',
    'md',
    'jpg',
    'jpeg',
    'png',
    'webp',
  ];

  const ext = file.name.split('.').pop()?.toLowerCase() || '';

  if (!allowedExts.includes(ext)) {
    return {
      valid: false,
      error: `File type .${ext} is not supported. Use PDF, Word, Excel, or image files.`,
    };
  }

  if (file.size > maxSizeMB * 1024 * 1024) {
    return {
      valid: false,
      error: `File is too large. Maximum size is ${maxSizeMB}MB.`,
    };
  }

  return { valid: true };
}
