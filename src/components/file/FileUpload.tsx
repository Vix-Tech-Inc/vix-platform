'use client';

import { FileDropzone } from './FileDropzone';
import { FileList } from './FileList';
import { useFileUpload } from '@/lib/hooks/useFileUpload';

interface FileUploadProps {
  className?: string;
  onUploaded?: () => void;
}

export function FileUpload({ className, onUploaded }: FileUploadProps) {
  const {
    files,
    isProcessing,
    uploadMultiple,
    removeFile,
  } = useFileUpload();

  const handleFiles = async (newFiles: File[]) => {
    await uploadMultiple(newFiles);
    onUploaded?.();
  };

  return (
    <div className={className}>
      <FileDropzone
        onFiles={handleFiles}
        isProcessing={isProcessing}
        maxFiles={5}
      />
      {files.length > 0 && (
        <div className="mt-4">
          <FileList files={files} onRemove={removeFile} />
        </div>
      )}
    </div>
  );
}