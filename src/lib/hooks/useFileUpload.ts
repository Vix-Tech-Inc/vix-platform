import { useCallback } from 'react';
import { useFileStore } from '@/lib/stores/fileStore';
import { useChatStore } from '@/lib/stores/chatStore';
import { validateFile, formatFileSize } from '@/lib/utils/file-processor';
import { v4 as uuidv4 } from 'uuid';

export function useFileUpload() {
  const {
    files,
    addFile,
    updateFile,
    removeFile,
    clearFiles,
    isProcessing,
    setProcessing,
  } = useFileStore();

  const { addMessage } = useChatStore();

  const processFile = useCallback(
    async (file: File) => {
      const validation = validateFile(file, 50);
      if (!validation.valid) {
        return { error: validation.error };
      }

      const fileId = uuidv4();
      const ext = file.name.split('.').pop()?.toLowerCase() || '';

      // Add to store
      addFile({
        id: fileId,
        name: file.name,
        size: file.size,
        type: ext,
      });

      setProcessing(true);

      try {
        // Step 1: Upload
        updateFile(fileId, { status: 'uploading', progress: 30 });

        const formData = new FormData();
        formData.append('file', file);

        const uploadRes = await fetch('/api/files/upload', {
          method: 'POST',
          body: formData,
        });

        if (!uploadRes.ok) {
          const err = await uploadRes.json();
          throw new Error(err.error || 'Upload failed');
        }

        const uploadData = await uploadRes.json();
        updateFile(fileId, { status: 'processing', progress: 60 });

        // Step 2: Process & Analyze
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

        // Step 3: Add file message to chat
        addMessage({
          role: 'user',
          content: `📎 I've uploaded a file: **${file.name}** (${formatFileSize(file.size)})`,
        });

        // Step 4: Add AI analysis response to chat
        addMessage({
          role: 'assistant',
          content: processData.aiResponse,
        });

        // Step 5: Add suggested questions as context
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
        const message =
          error instanceof Error ? error.message : 'Processing failed';

        updateFile(fileId, {
          status: 'error',
          error: message,
          progress: 0,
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
    [addFile, updateFile, addMessage, setProcessing]
  );

  const uploadMultiple = useCallback(
    async (files: File[]) => {
      for (const file of files) {
        await processFile(file);
      }
    },
    [processFile]
  );

  return {
    files,
    isProcessing,
    processFile,
    uploadMultiple,
    removeFile,
    clearFiles,
  };
}