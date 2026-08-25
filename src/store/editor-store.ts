import { create } from '@/lib/zustand'
import { IPAD_FRAMES } from '@/lib/preview/device-frames'
import { useProjectStore } from '@/store/project-store'
import type { DeviceFrame, EditorSettings, EditorStateMode } from '@/types'

interface EditorState extends EditorSettings {
  selectedIds: string[]
  stateMode: EditorStateMode
  zoom: number
  preview: boolean
  deviceFrame: DeviceFrame
  pressedPreviewIds: string[]
  panMode: boolean
  setSelectedIds: (ids: string[]) => void
  setStateMode: (mode: EditorStateMode) => void
  setZoom: (zoom: number) => void
  setPreview: (preview: boolean) => void
  setDeviceFrame: (frame: DeviceFrame) => void
  enterDeviceFrame: (frame: Exclude<DeviceFrame, 'none'>) => void
  togglePressedPreview: (id: string) => void
  clearPressedPreview: () => void
  patchSettings: (patch: Partial<EditorSettings>) => void
  setPanMode: (panMode: boolean) => void
}

function sameIds(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((id, i) => id === b[i])
}

export const useEditorStore = create<EditorState>((set) => ({
  selectedIds: [],
  stateMode: 'normal',
  zoom: 1,
  preview: false,
  deviceFrame: 'none',
  pressedPreviewIds: [],
  panMode: false,
  gridSize: 8,
  snapToGrid: true,
  snapToObjects: true,
  snapToCenter: true,
  showGrid: true,
  showRulers: true,
  showTouchTargets: false,
  previewSurface: 'dark',
  setSelectedIds: (selectedIds) =>
    set((state) => (sameIds(state.selectedIds, selectedIds) ? state : { selectedIds })),
  setStateMode: (stateMode) => set({ stateMode }),
  setZoom: (zoom) => set({ zoom }),
  setPreview: (preview) => set({ preview, pressedPreviewIds: [], ...(preview ? { deviceFrame: 'none' as const } : {}) }),
  setDeviceFrame: (deviceFrame) => set({ deviceFrame, preview: false }),
  enterDeviceFrame: (frame) => {
    const preset = IPAD_FRAMES[frame]
    const project = useProjectStore.getState().project
    if (project && (project.canvasWidth !== preset.width || project.canvasHeight !== preset.height)) {
      useProjectStore.getState().updateMeta({ canvasWidth: preset.width, canvasHeight: preset.height })
    }
    set({ deviceFrame: frame, preview: false, pressedPreviewIds: [] })
  },
  togglePressedPreview: (id) =>
    set((state) => ({
      pressedPreviewIds: state.pressedPreviewIds.includes(id)
        ? state.pressedPreviewIds.filter((item) => item !== id)
        : [...state.pressedPreviewIds, id],
    })),
  clearPressedPreview: () => set({ pressedPreviewIds: [] }),
  patchSettings: (patch) => set(patch),
  setPanMode: (panMode) => set({ panMode }),
}))
