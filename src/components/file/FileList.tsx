'use client';

import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText,
  Image,
  Table,
  File,
  CheckCircle,
  XCircle,
  Loader2,
  X,
  ChevronDown,
  ChevronUp,
  Brain,
} from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils/cn';
import { formatFileSize } from '@/lib/utils/file-processor';
import type { UploadedFile } from '@/lib/stores/fileStore';

interface FileListProps {
  files: UploadedFile[];
  onRemove: (id: string) => void;
}

const getFileIcon = (type: string) => {
  switch (type) {
    case 'pdf':
    case 'doc':
    case 'docx': return FileText;
    case 'xls':
    case 'xlsx': return Table;
    case 'jpg':
    case 'jpeg':
    case 'png':
    case 'webp': return Image;
    default: return File;
  }
};

const getFileColor = (type: string) => {
  switch (type) {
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

export function FileList({ files, onRemove }: FileListProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (files.length === 0) return null;

  return (
    <div className="space-y-3">
      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
        Uploaded Files ({files.length})
      </p>

      <AnimatePresence>
        {files.map((file) => {
          const Icon = getFileIcon(file.type);
          const color = getFileColor(file.type);
          const isExpanded = expandedId === file.id;

          return (
            <motion.div
              key={file.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="rounded-xl border border-gray-100 bg-white overflow-hidden shadow-sm"
            >
              {/* File Header */}
              <div className="flex items-center gap-3 p-3">
                {/* Icon */}
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: `${color}15` }}
                >
                  <Icon size={18} style={{ color }} />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">
                    {file.name}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-gray-400">
                      {formatFileSize(file.size)}
                    </span>
                    {file.pages && (
                      <span className="text-xs text-gray-400">
                        · {file.pages} pages
                      </span>
                    )}
                    {file.wordCount && (
                      <span className="text-xs text-gray-400">
                        · {file.wordCount.toLocaleString()} words
                      </span>
                    )}
                  </div>

                  {/* Progress bar */}
                  {file.status === 'uploading' ||
                    file.status === 'processing' ? (
                    <div className="mt-1.5 h-1 bg-gray-100 rounded-full overflow-hidden">
                      <motion.div
                        className="h-full bg-primary rounded-full"
                        initial={{ width: '0%' }}
                        animate={{ width: `${file.progress}%` }}
                        transition={{ duration: 0.3 }}
                      />
                    </div>
                  ) : null}
                </div>

                {/* Status */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  {file.status === 'uploading' && (
                    <span className="text-xs text-blue-500 font-medium">
                      Uploading...
                    </span>
                  )}
                  {file.status === 'processing' && (
                    <div className="flex items-center gap-1 text-primary">
                      <Loader2 size={14} className="animate-spin" />
                      <span className="text-xs font-medium">
                        Analyzing...
                      </span>
                    </div>
                  )}
                  {file.status === 'ready' && (
                    <CheckCircle size={16} className="text-emerald-500" />
                  )}
                  {file.status === 'error' && (
                    <XCircle size={16} className="text-red-500" />
                  )}

                  {/* Expand button */}
                  {file.status === 'ready' && file.analysis && (
                    <button
                      onClick={() =>
                        setExpandedId(isExpanded ? null : file.id)
                      }
                      className="p-1 text-gray-400 hover:text-gray-600 rounded"
                    >
                      {isExpanded ? (
                        <ChevronUp size={14} />
                      ) : (
                        <ChevronDown size={14} />
                      )}
                    </button>
                  )}

                  {/* Remove */}
                  <button
                    onClick={() => onRemove(file.id)}
                    className="p-1 text-gray-300 hover:text-red-400 rounded transition-colors"
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>

              {/* Expanded Analysis */}
              <AnimatePresence>
                {isExpanded && file.analysis && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="border-t border-gray-100 bg-gray-50 overflow-hidden"
                  >
                    <div className="p-4 space-y-3">
                      {/* AI Analysis Badge */}
                      <div className="flex items-center gap-2">
                        <Brain size={14} className="text-primary" />
                        <span className="text-xs font-semibold text-primary">
                          AI Analysis Results
                        </span>
                      </div>

                      {/* Summary */}
                      <p className="text-xs text-gray-600 leading-relaxed">
                        {file.analysis.summary}
                      </p>

                      {/* Services */}
                      {file.analysis.services?.length > 0 && (
                        <div>
                          <p className="text-xs font-medium text-gray-500 mb-1.5">
                            Recommended Services:
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {file.analysis.services.map((s: string) => (
                              <span
                                key={s}
                                className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-medium"
                              >
                                {s}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Requirements */}
                      {file.analysis.requirements?.length > 0 && (
                        <div>
                          <p className="text-xs font-medium text-gray-500 mb-1.5">
                            Key Requirements:
                          </p>
                          <ul className="space-y-1">
                            {file.analysis.requirements
                              .slice(0, 4)
                              .map((r: string, i: number) => (
                                <li
                                  key={i}
                                  className="flex items-start gap-1.5 text-xs text-gray-600"
                                >
                                  <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1 flex-shrink-0" />
                                  {r}
                                </li>
                              ))}
                          </ul>
                        </div>
                      )}

                      {/* Budget & Timeline */}
                      <div className="grid grid-cols-2 gap-3">
                        {file.analysis.budget &&
                          file.analysis.budget !== 'Not specified' && (
                            <div className="p-2 rounded-lg bg-white border border-gray-100">
                              <p className="text-xs text-gray-400">
                                Budget
                              </p>
                              <p className="text-xs font-semibold text-gray-700">
                                {file.analysis.budget}
                              </p>
                            </div>
                          )}
                        {file.analysis.timeline &&
                          file.analysis.timeline !== 'Not specified' && (
                            <div className="p-2 rounded-lg bg-white border border-gray-100">
                              <p className="text-xs text-gray-400">
                                Timeline
                              </p>
                              <p className="text-xs font-semibold text-gray-700">
                                {file.analysis.timeline}
                              </p>
                            </div>
                          )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Error message */}
              {file.status === 'error' && file.error && (
                <div className="px-3 pb-3">
                  <p className="text-xs text-red-500">{file.error}</p>
                </div>
              )}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}