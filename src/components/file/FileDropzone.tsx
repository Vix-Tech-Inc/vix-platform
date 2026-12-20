'use client';

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload,
  FileText,
  Image,
  Table,
  File,
  X,
  Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { formatFileSize } from '@/lib/utils/file-processor';

interface FileDropzoneProps {
  onFiles: (files: File[]) => void;
  isProcessing: boolean;
  maxFiles?: number;
  className?: string;
}

const getFileIcon = (ext: string) => {
  switch (ext) {
    case 'pdf':
      return FileText;
    case 'doc':
    case 'docx':
      return FileText;
    case 'xls':
    case 'xlsx':
      return Table;
    case 'jpg':
    case 'jpeg':
    case 'png':
    case 'webp':
      return Image;
    default:
      return File;
  }
};

const getFileColor = (ext: string) => {
  switch (ext) {
    case 'pdf': return '#EF4444';
    case 'doc':
    case 'docx': return '#2563EB';
    case 'xls':
    case 'xlsx': return '#16A34A';
    case 'jpg':
    case 'jpeg':
    case 'png':
    case 'webp': return '#9D4EDD';
    default: return '#6B7280';
  }
};

export function FileDropzone({
  onFiles,
  isProcessing,
  maxFiles = 5,
  className,
}: FileDropzoneProps) {
  const [draggedFiles, setDraggedFiles] = useState<File[]>([]);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      setDraggedFiles([]);
      onFiles(acceptedFiles);
    },
    [onFiles]
  );

  const { getRootProps, getInputProps, isDragActive, isDragReject } =
    useDropzone({
      onDrop,
      onDragEnter: () => { },
      maxFiles,
      accept: {
        'application/pdf': ['.pdf'],
        'application/msword': ['.doc'],
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
        'application/vnd.ms-excel': ['.xls'],
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
        'text/plain': ['.txt'],
        'text/csv': ['.csv'],
        'image/jpeg': ['.jpg', '.jpeg'],
        'image/png': ['.png'],
        'image/webp': ['.webp'],
      },
      disabled: isProcessing,
    });

  return (
    <div className={className}>
      <div
        {...getRootProps()}
        className={cn(
          'relative border-2 border-dashed rounded-2xl p-8 text-center transition-all duration-200 cursor-pointer',
          isDragActive && !isDragReject
            ? 'border-primary bg-primary/5 scale-[1.01]'
            : isDragReject
              ? 'border-red-400 bg-red-50'
              : isProcessing
                ? 'border-gray-200 bg-gray-50 cursor-not-allowed opacity-60'
                : 'border-gray-200 hover:border-primary hover:bg-primary/2 bg-gray-50'
        )}
      >
        <input {...getInputProps()} />

        <AnimatePresence mode="wait">
          {isProcessing ? (
            <motion.div
              key="processing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-3"
            >
              <Loader2
                size={36}
                className="text-primary animate-spin"
              />
              <div>
                <p className="text-sm font-semibold text-gray-700">
                  AI is analyzing your document...
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  Extracting insights and requirements
                </p>
              </div>
            </motion.div>
          ) : isDragActive ? (
            <motion.div
              key="dragging"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center gap-3"
            >
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
                <Upload size={24} className="text-primary" />
              </div>
              <p className="text-sm font-semibold text-primary">
                Drop your files here
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center gap-4"
            >
              <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center">
                <Upload size={26} className="text-gray-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-700 mb-1">
                  Drop files here or{' '}
                  <span className="text-primary">browse</span>
                </p>
                <p className="text-xs text-gray-400">
                  PDF, Word, Excel, Images · Up to 50MB each
                </p>
              </div>

              {/* Supported formats */}
              <div className="flex flex-wrap justify-center gap-2">
                {['PDF', 'DOCX', 'XLSX', 'PNG', 'JPG'].map((fmt) => (
                  <span
                    key={fmt}
                    className="px-2 py-0.5 rounded-md bg-white border border-gray-200 text-xs text-gray-500 font-medium"
                  >
                    {fmt}
                  </span>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* AI capability hint */}
      <div className="mt-3 flex items-start gap-2 p-3 rounded-xl bg-primary/5 border border-primary/10">
        <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center flex-shrink-0 mt-0.5">
          <span className="text-white text-xs">✦</span>
        </div>
        <p className="text-xs text-gray-600 leading-relaxed">
          <span className="font-semibold text-primary">AI-Powered Analysis:</span>{' '}
          Upload your project brief, RFP, business requirements, or any document.
          Our AI will read it, extract your requirements, and provide instant
          personalized recommendations.
        </p>
      </div>
    </div>
  );
}