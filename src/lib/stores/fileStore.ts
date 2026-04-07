import { create } from 'zustand';

export type UploadedFile = {
  id: string;
  name: string;
  size: number;
  type: string;
  status: 'uploading' | 'processing' | 'ready' | 'error';
  progress: number;
  analysis?: any;
  aiResponse?: string;
  preview?: string;
  wordCount?: number;
  pages?: number;
  error?: string;
};

interface FileStore {
  files: UploadedFile[];
  isProcessing: boolean;
  addFile: (file: Omit<UploadedFile, 'status' | 'progress'>) => void;
  updateFile: (id: string, updates: Partial<UploadedFile>) => void;
  removeFile: (id: string) => void;
  clearFiles: () => void;
  setProcessing: (processing: boolean) => void;
}

export const useFileStore = create<FileStore>((set) => ({
  files: [],
  isProcessing: false,

  addFile: (file) =>
    set((state) => ({
      files: [
        ...state.files,
        { ...file, status: 'uploading', progress: 0 },
      ],
    })),

  updateFile: (id, updates) =>
    set((state) => ({
      files: state.files.map((f) =>
        f.id === id ? { ...f, ...updates } : f
      ),
    })),

  removeFile: (id) =>
    set((state) => ({
      files: state.files.filter((f) => f.id !== id),
    })),

  clearFiles: () => set({ files: [] }),
  setProcessing: (isProcessing) => set({ isProcessing }),
}));