import { create } from '@/lib/zustand'
import type { AppView, LibraryTab } from '@/types'

export type Toast = { id: string; message: string }

interface UiState {
  view: AppView
  commandOpen: boolean
  newProjectOpen: boolean
  addComponentOpen: boolean
  exportOpen: boolean
  contextMenu: { x: number; y: number } | null
  toasts: Toast[]
  libraryTab: LibraryTab
  setView: (view: AppView) => void
  setCommandOpen: (open: boolean) => void
  setNewProjectOpen: (open: boolean) => void
  setAddComponentOpen: (open: boolean) => void
  setExportOpen: (open: boolean) => void
  setContextMenu: (menu: { x: number; y: number } | null) => void
  setLibraryTab: (tab: LibraryTab) => void
  toast: (message: string) => void
  dismissToast: (id: string) => void
}

export const useUiStore = create<UiState>((set) => ({
  view: 'welcome',
  commandOpen: false,
  newProjectOpen: false,
  addComponentOpen: false,
  exportOpen: false,
  contextMenu: null,
  toasts: [],
  libraryTab: 'components',
  setView: (view) => set({ view }),
  setCommandOpen: (commandOpen) => set({ commandOpen }),
  setNewProjectOpen: (newProjectOpen) => set({ newProjectOpen }),
  setAddComponentOpen: (addComponentOpen) => set({ addComponentOpen }),
  setExportOpen: (exportOpen) => set({ exportOpen }),
  setContextMenu: (contextMenu) => set({ contextMenu }),
  setLibraryTab: (libraryTab) => set({ libraryTab }),
  toast: (message) => {
    const id = crypto.randomUUID()
    set((state) => ({ toasts: [...state.toasts, { id, message }] }))
    window.setTimeout(() => {
      set((state) => ({ toasts: state.toasts.filter((item) => item.id !== id) }))
    }, 2400)
  },
  dismissToast: (id) => set((state) => ({ toasts: state.toasts.filter((item) => item.id !== id) })),
}))
