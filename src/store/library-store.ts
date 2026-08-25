import { create } from '@/lib/zustand'
import { listGlobalStyles, listPalettes, listTemplates, putGlobalStyle, putPalette, putTemplate } from '@/lib/storage/db'
import type { ComponentTemplate, SavedStyle } from '@/types'

interface LibraryState {
  templates: ComponentTemplate[]
  globalStyles: SavedStyle[]
  palettes: Array<{ id: string; name: string; colors: string[] }>
  favorites: string[]
  load: () => Promise<void>
  addTemplate: (template: ComponentTemplate) => Promise<void>
  addStyle: (style: SavedStyle) => Promise<void>
  addPalette: (name: string, colors: string[]) => Promise<void>
  toggleFavorite: (key: string) => void
}

export const useLibraryStore = create<LibraryState>((set, get) => ({
  templates: [],
  globalStyles: [],
  palettes: [],
  favorites: [],
  load: async () => {
    const [templates, globalStyles, palettes] = await Promise.all([
      listTemplates(),
      listGlobalStyles(),
      listPalettes(),
    ])
    set({ templates, globalStyles, palettes })
  },
  addTemplate: async (template) => {
    await putTemplate(template)
    set({ templates: [...get().templates, template] })
  },
  addStyle: async (style) => {
    await putGlobalStyle(style)
    set({ globalStyles: [...get().globalStyles, style] })
  },
  addPalette: async (name, colors) => {
    const palette = { id: crypto.randomUUID(), name, colors }
    await putPalette(palette)
    set({ palettes: [...get().palettes, palette] })
  },
  toggleFavorite: (key) => {
    const favorites = get().favorites.includes(key)
      ? get().favorites.filter((item) => item !== key)
      : [...get().favorites, key]
    set({ favorites })
  },
}))
