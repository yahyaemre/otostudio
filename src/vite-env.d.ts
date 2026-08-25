/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_GOOGLE_FONTS_API_KEY?: string
  readonly VITE_UNSPLASH_ACCESS_KEY?: string
  readonly VITE_PEXELS_API_KEY?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

interface Window {
  showOpenFilePicker?: (options?: {
    types?: Array<{ description?: string; accept: Record<string, string[]> }>
    multiple?: boolean
  }) => Promise<FileSystemFileHandle[]>
  showDirectoryPicker?: () => Promise<FileSystemDirectoryHandle>
}

interface FileSystemDirectoryHandle {
  getFileHandle(name: string, options?: { create?: boolean }): Promise<FileSystemFileHandle>
}

interface FileSystemFileHandle {
  getFile(): Promise<File>
  createWritable(): Promise<{ write: (data: string) => Promise<void>; close: () => Promise<void> }>
}
