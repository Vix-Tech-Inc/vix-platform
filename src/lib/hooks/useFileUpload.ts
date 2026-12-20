import { useCallback } from 'react';
import { useFileStore } from '@/lib/stores/fileStore';
import { useChatStore } from '@/lib/stores/chatStore';
import { validateFile, formatFileSize } from '@/lib/utils/file-processor';
import { v4 as uuidv4 } from 'uuid';

export function useFileUpload() {
  const { files, addFile, updateFile, removeFile, clearFiles, isProcessing, setProcessing } = useFileStore();
  const { addMessage, updateMessage } = useChatStore();

  const processFile = useCallback(
    async (file: File) => {
      const validation = validateFile(file, 50);
      const ext = file.name.split('.').pop()?.toLowerCase() || '';

      if (!validation.valid) {
        addMessage({ role: 'assistant', content: `I couldn't accept "${file.name}" — ${validation.error}` });
        return { error: validation.error };
      }

      const fileId = uuidv4();
      addFile({ id: fileId, name: file.name, size: file.size, type: ext });

      // ── Optimistic chat bubble — appears the instant the file is picked,
      // before upload even starts. Content is non-empty so it never breaks
      // the /api/chat schema (content.min(1)) on later text messages.
      const chatMessageId = addMessage({
        role: 'user',
        content: `📎 ${file.name}`,
        attachment: { name: file.name, size: file.size, type: ext, status: 'uploading', progress: 10 },
      });

      setProcessing(true);

      try {
        updateFile(fileId, { status: 'uploading', progress: 30 });
        updateMessage(chatMessageId, {
          attachment: { name: file.name, size: file.size, type: ext, status: 'uploading', progress: 30 },
        });

        const formData = new FormData();
        formData.append('file', file);
        const uploadRes = await fetch('/api/files/upload', { method: 'POST', body: formData });
        if (!uploadRes.ok) {
          const err = await uploadRes.json();
          throw new Error(err.error || 'Upload failed');
        }
        const uploadData = await uploadRes.json();

        updateFile(fileId, { status: 'processing', progress: 60 });
        updateMessage(chatMessageId, {
          attachment: { name: file.name, size: file.size, type: ext, status: 'processing', progress: 60 },
        });

        const processRes = await fetch('/api/files/process', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fileId: uploadData.fileId,
            fileName: uploadData.fileName,
            mimeType: uploadData.mimeType,
            data: uploadData.data,
          }),
        });
        if (!processRes.ok) {
          const err = await processRes.json();
          throw new Error(err.error || 'Processing failed');
        }
        const processData = await processRes.json();

        updateFile(fileId, {
          status: 'ready',
          progress: 100,
          analysis: processData.analysis,
          aiResponse: processData.aiResponse,
          preview: processData.processedFile.preview,
          wordCount: processData.processedFile.wordCount,
          pages: processData.processedFile.pages,
        });

        // ── Attachment bubble flips to "Analyzed" — no separate
        // "I've uploaded a file" text message needed; the chip says it.
        updateMessage(chatMessageId, {
          attachment: { name: file.name, size: file.size, type: ext, status: 'ready', progress: 100 },
        });

        // ── Agent's thorough analysis — arrives after completion,
        // as its own message; never blocks sendMessage() for text chat.
        addMessage({ role: 'assistant', content: processData.aiResponse });

        if (processData.analysis?.suggestedQuestions?.length > 0) {
          const questions = processData.analysis.suggestedQuestions
            .slice(0, 3)
            .map((q: string) => `• ${q}`)
            .join('\n');
          addMessage({
            role: 'assistant',
            content: `To give you the most accurate proposal, I have a few questions:\n\n${questions}`,
          });
        }

        return { success: true, analysis: processData.analysis };
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Processing failed';

        updateFile(fileId, { status: 'error', error: message, progress: 0 });
        updateMessage(chatMessageId, {
          attachment: { name: file.name, size: file.size, type: ext, status: 'error', progress: 0, error: message },
        });

        addMessage({
          role: 'assistant',
          content: `I had trouble processing "${file.name}". ${message}. You can still describe your requirements in the chat and I'll help you directly.`,
        });

        return { error: message };
      } finally {
        setProcessing(false);
      }
    },
    [addFile, updateFile, addMessage, updateMessage, setProcessing]
  );

  const uploadMultiple = useCallback(
    async (newFiles: File[]) => {
      for (const file of newFiles) {
        await processFile(file); // sequential, matching your original pattern — avoids hammering the AI provider with parallel analysis calls
      }
    },
    [processFile]
  );

  return { files, isProcessing, processFile, uploadMultiple, removeFile, clearFiles };
}