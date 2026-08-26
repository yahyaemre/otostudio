import { create } from '@/lib/zustand'
import { applyStyleToObject, applyTokensToObject, cloneObject, objectToStyle } from '@/lib/components/factory'
import { putProject } from '@/lib/storage/db'
import { uniquifyAllNames } from '@/utils/unique-name'
import type {
  Asset,
  CanvasBackground,
  ComponentType,
  DesignObject,
  DesignTokens,
  EditorStateMode,
  Page,
  Project,
  SavedStyle,
  StyleBindingKey,
  TokenColorKey,
} from '@/types'
import { autoPressed } from '@/utils/color'
import { uid } from '@/utils/id'
import {
  alignObjects,
  distributeObjects,
  layoutGrid,
  layoutStack,
  scaleObjects,
  snap,
} from '@/utils/geometry'

type Snapshot = Pick<Project, 'pages' | 'activePageId' | 'tokens' | 'background' | 'styles' | 'canvasWidth' | 'canvasHeight' | 'guides' | 'assets'>

interface ProjectState {
  project: Project | null
  saveStatus: 'saved' | 'saving' | 'unsaved' | 'error'
  past: Snapshot[]
  future: Snapshot[]
  setProject: (project: Project | null) => void
  markSaved: () => void
  markSaving: () => void
  undo: () => void
  redo: () => void
  canUndo: () => boolean
  canRedo: () => boolean
  updateMeta: (patch: Partial<Pick<Project, 'name' | 'canvasWidth' | 'canvasHeight' | 'theme'>>) => void
  setBackground: (background: CanvasBackground) => void
  setTokens: (tokens: DesignTokens) => void
  patchTokenColor: (key: TokenColorKey, value: string) => void
  addPage: (name?: string) => void
  duplicatePage: (id: string) => void
  deletePage: (id: string) => void
  renamePage: (id: string, name: string) => void
  setActivePage: (id: string) => void
    addObject: (object: DesignObject, history?: boolean) => void
    addObjects: (objects: DesignObject[]) => void
    addAsset: (asset: Asset) => void
    removeAsset: (id: string) => void
  removeSelected: (ids: string[]) => void
  duplicateSelected: (ids: string[]) => string[]
  patchObjects: (ids: string[], patch: Partial<DesignObject>, history?: boolean) => void
  patchState: (
    ids: string[],
    mode: EditorStateMode,
    patch: Partial<DesignObject['states']['normal']>,
  ) => void
  applyBindings: (ids: string[], key: StyleBindingKey, token: TokenColorKey | null) => void
  applyQuick: (ids: string[], apply: (obj: DesignObject, tokens: DesignTokens) => DesignObject) => void
  applySavedStyle: (ids: string[], style: SavedStyle) => void
  saveStyleFrom: (id: string, name: string) => SavedStyle | null
  autoPressed: (ids: string[], brightness: number, saturation: number) => void
  transform: (
    updates: Array<{ id: string; x: number; y: number; width: number; height: number; rotation: number }>,
    grid?: number | false,
  ) => void
  reorder: (idsInOrder: string[]) => void
  groupSelected: (ids: string[]) => void
  ungroupSelected: (ids: string[]) => void
  align: (ids: string[], edge: 'left' | 'right' | 'top' | 'bottom' | 'centerX' | 'centerY') => void
  distribute: (ids: string[], axis: 'horizontal' | 'vertical') => void
  stack: (ids: string[], direction: 'horizontal' | 'vertical', gap: number) => void
  gridLayout: (ids: string[], columns: number, gap: number) => void
  nugde: (ids: string[], dx: number, dy: number) => void
  bring: (ids: string[], dir: 'forward' | 'backward' | 'front' | 'back') => void
  scaleDesign: (width: number, height: number) => void
  swapTypes: (ids: string[], type: ComponentType, factory: (obj: DesignObject, type: ComponentType) => DesignObject) => void
  setThumbnail: (dataUrl: string) => void
}

function snapshotOf(project: Project): Snapshot {
  return structuredClone({
    pages: project.pages,
    activePageId: project.activePageId,
    tokens: project.tokens,
    background: project.background,
    styles: project.styles,
    canvasWidth: project.canvasWidth,
    canvasHeight: project.canvasHeight,
    guides: project.guides,
    assets: project.assets,
  })
}

function applySnapshot(project: Project, snap: Snapshot): Project {
  return { ...project, ...snap, modifiedAt: new Date().toISOString() }
}

function mapActivePage(project: Project, fn: (page: Page) => Page): Project {
  return {
    ...project,
    modifiedAt: new Date().toISOString(),
    pages: project.pages.map((page) => (page.id === project.activePageId ? fn(page) : page)),
  }
}

function mapObjects(project: Project, ids: string[], fn: (obj: DesignObject) => DesignObject): Project {
  const set = new Set(ids)
  return mapActivePage(project, (page) => ({
    ...page,
    objects: page.objects.map((obj) => (set.has(obj.id) ? fn(obj) : obj)),
  }))
}

export const useProjectStore = create<ProjectState>((set, get) => {
  const commit = (next: Project, history = true) => {
    const current = get().project
    if (!current) {
      set({ project: next, saveStatus: 'unsaved' })
      return
    }
    set({
      project: next,
      saveStatus: 'unsaved',
      past: history ? [...get().past.slice(-79), snapshotOf(current)] : get().past,
      future: history ? [] : get().future,
    })
  }

  return {
    project: null,
    saveStatus: 'saved',
    past: [],
    future: [],
    setProject: (project) => {
      if (!project) {
        set({ project: null, past: [], future: [], saveStatus: 'saved' })
        return
      }
      const pages = project.pages.map((page) => ({
        ...page,
        objects: uniquifyAllNames(page.objects),
      }))
      const changed = pages.some((page, index) =>
        page.objects.some((obj, objectIndex) => obj.name !== project.pages[index]!.objects[objectIndex]!.name),
      )
      set({
        project: { ...project, pages },
        past: [],
        future: [],
        saveStatus: changed ? 'unsaved' : 'saved',
      })
    },
    markSaved: () => set({ saveStatus: 'saved' }),
    markSaving: () => set({ saveStatus: 'saving' }),
    canUndo: () => get().past.length > 0,
    canRedo: () => get().future.length > 0,
    undo: () => {
      const { project, past, future } = get()
      if (!project || !past.length) return
      const prev = past[past.length - 1]!
      set({
        project: applySnapshot(project, prev),
        past: past.slice(0, -1),
        future: [snapshotOf(project), ...future],
        saveStatus: 'unsaved',
      })
    },
    redo: () => {
      const { project, past, future } = get()
      if (!project || !future.length) return
      const next = future[0]!
      set({
        project: applySnapshot(project, next),
        past: [...past, snapshotOf(project)],
        future: future.slice(1),
        saveStatus: 'unsaved',
      })
    },
    updateMeta: (patch) => {
      const project = get().project
      if (!project) return
      commit({ ...project, ...patch, modifiedAt: new Date().toISOString() })
    },
    setBackground: (background) => {
      const project = get().project
      if (!project) return
      commit({ ...project, background, modifiedAt: new Date().toISOString() })
    },
    setTokens: (tokens) => {
      const project = get().project
      if (!project) return
      commit({
        ...project,
        tokens,
        pages: project.pages.map((page) => ({
          ...page,
          objects: page.objects.map((obj) => applyTokensToObject(obj, tokens)),
        })),
        modifiedAt: new Date().toISOString(),
      })
    },
    patchTokenColor: (key, value) => {
      const project = get().project
      if (!project) return
      const tokens = { ...project.tokens, colors: { ...project.tokens.colors, [key]: value } }
      get().setTokens(tokens)
    },
    addPage: (name) => {
      const project = get().project
      if (!project) return
      const page: Page = {
        id: uid('page'),
        name: name ?? `Page ${project.pages.length + 1}`,
        thumbnail: null,
        objects: [],
      }
      commit({
        ...project,
        pages: [...project.pages, page],
        activePageId: page.id,
        modifiedAt: new Date().toISOString(),
      })
    },
    duplicatePage: (id) => {
      const project = get().project
      if (!project) return
      const page = project.pages.find((item) => item.id === id)
      if (!page) return
      const copy: Page = {
        ...structuredClone(page),
        id: uid('page'),
        name: `${page.name} copy`,
        objects: page.objects.map((obj) => cloneObject(obj, 0)),
      }
      commit({
        ...project,
        pages: [...project.pages, copy],
        activePageId: copy.id,
        modifiedAt: new Date().toISOString(),
      })
    },
    deletePage: (id) => {
      const project = get().project
      if (!project || project.pages.length <= 1) return
      const pages = project.pages.filter((page) => page.id !== id)
      commit({
        ...project,
        pages,
        activePageId: project.activePageId === id ? pages[0]!.id : project.activePageId,
        modifiedAt: new Date().toISOString(),
      })
    },
    renamePage: (id, name) => {
      const project = get().project
      if (!project) return
      commit({
        ...project,
        pages: project.pages.map((page) => (page.id === id ? { ...page, name } : page)),
        modifiedAt: new Date().toISOString(),
      })
    },
    setActivePage: (id) => {
      const project = get().project
      if (!project) return
      set({ project: { ...project, activePageId: id } })
    },
    addObject: (object, history = true) => {
      const project = get().project
      if (!project) return
      commit(
        mapActivePage(project, (page) => ({
          ...page,
          objects: uniquifyAllNames([...page.objects, object]),
        })),
        history,
      )
    },
    addObjects: (objects) => {
      const project = get().project
      if (!project) return
      commit(
        mapActivePage(project, (page) => ({
          ...page,
          objects: uniquifyAllNames([...page.objects, ...objects]),
        })),
      )
    },
    addAsset: (asset) => {
      const project = get().project
      if (!project) return
      if (project.assets.some((item) => item.src === asset.src && item.name === asset.name)) return
      commit({ ...project, assets: [...project.assets, asset], modifiedAt: new Date().toISOString() }, false)
    },
    removeAsset: (id) => {
      const project = get().project
      if (!project) return
      commit({ ...project, assets: project.assets.filter((item) => item.id !== id), modifiedAt: new Date().toISOString() }, false)
    },
    removeSelected: (ids) => {
      const project = get().project
      if (!project) return
      const setIds = new Set(ids)
      commit(
        mapActivePage(project, (page) => ({
          ...page,
          objects: page.objects.filter((obj) => !setIds.has(obj.id)),
        })),
      )
    },
    duplicateSelected: (ids) => {
      const project = get().project
      if (!project) return []
      const page = project.pages.find((item) => item.id === project.activePageId)
      if (!page) return []
      const copies = page.objects.filter((obj) => ids.includes(obj.id)).map((obj) => cloneObject(obj))
      commit(mapActivePage(project, (item) => ({ ...item, objects: uniquifyAllNames([...item.objects, ...copies]) })))
      return copies.map((obj) => obj.id)
    },
    patchObjects: (ids, patch, history = true) => {
      const project = get().project
      if (!project) return
      commit(
        mapObjects(project, ids, (obj) => ({ ...obj, ...patch })),
        history,
      )
    },
    patchState: (ids, mode, patch) => {
      const project = get().project
      if (!project) return
      commit(
        mapObjects(project, ids, (obj) => ({
          ...obj,
          states: {
            ...obj.states,
            [mode]: { ...obj.states[mode], ...patch, shadow: patch.shadow ?? obj.states[mode].shadow },
          },
        })),
      )
    },
    applyBindings: (ids, key, token) => {
      const project = get().project
      if (!project) return
      commit(
        mapObjects(project, ids, (obj) => {
          const bindings = { ...obj.bindings }
          if (!token) delete bindings[key]
          else bindings[key] = token
          const next = { ...obj, bindings }
          return token ? applyTokensToObject(next, project.tokens) : next
        }),
      )
    },
    applyQuick: (ids, apply) => {
      const project = get().project
      if (!project) return
      commit(mapObjects(project, ids, (obj) => apply(obj, project.tokens)))
    },
    applySavedStyle: (ids, style) => {
      const project = get().project
      if (!project) return
      commit(mapObjects(project, ids, (obj) => applyStyleToObject(obj, style)))
    },
    saveStyleFrom: (id, name) => {
      const project = get().project
      if (!project) return null
      const page = project.pages.find((item) => item.id === project.activePageId)
      const obj = page?.objects.find((item) => item.id === id)
      if (!obj) return null
      const style = objectToStyle(obj, name)
      commit({ ...project, styles: [...project.styles, style], modifiedAt: new Date().toISOString() })
      void putProject({ ...get().project! })
      return style
    },
    autoPressed: (ids, brightness, saturation) => {
      const project = get().project
      if (!project) return
      commit(
        mapObjects(project, ids, (obj) => {
          const bg = autoPressed(obj.states.normal.background, brightness, saturation)
          return {
            ...obj,
            states: {
              ...obj.states,
              pressed: {
                ...obj.states.pressed,
                background: bg,
                borderColor: bg,
              },
            },
          }
        }),
      )
    },
    transform: (updates, grid) => {
      const project = get().project
      if (!project) return
      const map = new Map(updates.map((item) => [item.id, item]))
      let changed = false
      const pages = project.pages.map((page) => {
        if (page.id !== project.activePageId) return page
        const objects = page.objects.map((obj) => {
          const next = map.get(obj.id)
          if (!next) return obj
          const x = grid ? snap(next.x, grid) : next.x
          const y = grid ? snap(next.y, grid) : next.y
          if (
            obj.x === x &&
            obj.y === y &&
            obj.width === next.width &&
            obj.height === next.height &&
            obj.rotation === next.rotation
          ) {
            return obj
          }
          changed = true
          return { ...obj, x, y, width: next.width, height: next.height, rotation: next.rotation }
        })
        return changed ? { ...page, objects } : page
      })
      if (!changed) return
      commit({ ...project, pages, modifiedAt: new Date().toISOString() })
    },
    reorder: (idsInOrder) => {
      const project = get().project
      if (!project) return
      commit(
        mapActivePage(project, (page) => {
          const byId = new Map(page.objects.map((obj) => [obj.id, obj]))
          const objects = idsInOrder.map((id) => byId.get(id)).filter((obj): obj is DesignObject => Boolean(obj))
          return { ...page, objects }
        }),
      )
    },
    groupSelected: (ids) => {
      const gid = uid('group')
      get().patchObjects(ids, { groupId: gid })
    },
    ungroupSelected: (ids) => {
      get().patchObjects(ids, { groupId: null })
    },
    align: (ids, edge) => {
      const project = get().project
      if (!project) return
      const page = project.pages.find((item) => item.id === project.activePageId)
      if (!page) return
      const selected = page.objects.filter((obj) => ids.includes(obj.id))
      const next = alignObjects(selected, edge)
      const map = new Map(next.map((obj) => [obj.id, obj]))
      commit(
        mapActivePage(project, (item) => ({
          ...item,
          objects: item.objects.map((obj) => map.get(obj.id) ?? obj),
        })),
      )
    },
    distribute: (ids, axis) => {
      const project = get().project
      if (!project) return
      const page = project.pages.find((item) => item.id === project.activePageId)
      if (!page) return
      const selected = page.objects.filter((obj) => ids.includes(obj.id))
      const next = distributeObjects(selected, axis)
      const map = new Map(next.map((obj) => [obj.id, obj]))
      commit(
        mapActivePage(project, (item) => ({
          ...item,
          objects: item.objects.map((obj) => map.get(obj.id) ?? obj),
        })),
      )
    },
    stack: (ids, direction, gap) => {
      const project = get().project
      if (!project) return
      const page = project.pages.find((item) => item.id === project.activePageId)
      if (!page) return
      const selected = page.objects.filter((obj) => ids.includes(obj.id))
      const next = layoutStack(selected, direction, gap)
      const map = new Map(next.map((obj) => [obj.id, obj]))
      commit(
        mapActivePage(project, (item) => ({
          ...item,
          objects: item.objects.map((obj) => map.get(obj.id) ?? obj),
        })),
      )
    },
    gridLayout: (ids, columns, gap) => {
      const project = get().project
      if (!project) return
      const page = project.pages.find((item) => item.id === project.activePageId)
      if (!page) return
      const selected = page.objects.filter((obj) => ids.includes(obj.id))
      const next = layoutGrid(selected, columns, gap)
      const map = new Map(next.map((obj) => [obj.id, obj]))
      commit(
        mapActivePage(project, (item) => ({
          ...item,
          objects: item.objects.map((obj) => map.get(obj.id) ?? obj),
        })),
      )
    },
    nugde: (ids, dx, dy) => {
      const project = get().project
      if (!project) return
      commit(mapObjects(project, ids, (obj) => ({ ...obj, x: obj.x + dx, y: obj.y + dy })))
    },
    bring: (ids, dir) => {
      const project = get().project
      if (!project) return
      commit(
        mapActivePage(project, (page) => {
          const setIds = new Set(ids)
          const selected = page.objects.filter((obj) => setIds.has(obj.id))
          const rest = page.objects.filter((obj) => !setIds.has(obj.id))
          if (dir === 'front') return { ...page, objects: [...rest, ...selected] }
          if (dir === 'back') return { ...page, objects: [...selected, ...rest] }
          const objects = [...page.objects]
          if (dir === 'forward') {
            for (let i = objects.length - 2; i >= 0; i -= 1) {
              if (setIds.has(objects[i]!.id) && !setIds.has(objects[i + 1]!.id)) {
                ;[objects[i], objects[i + 1]] = [objects[i + 1]!, objects[i]!]
              }
            }
          } else {
            for (let i = 1; i < objects.length; i += 1) {
              if (setIds.has(objects[i]!.id) && !setIds.has(objects[i - 1]!.id)) {
                ;[objects[i], objects[i - 1]] = [objects[i - 1]!, objects[i]!]
              }
            }
          }
          return { ...page, objects }
        }),
      )
    },
    scaleDesign: (width, height) => {
      const project = get().project
      if (!project) return
      commit({
        ...project,
        canvasWidth: width,
        canvasHeight: height,
        pages: project.pages.map((page) => ({
          ...page,
          objects: scaleObjects(page.objects, { width: project.canvasWidth, height: project.canvasHeight }, { width, height }),
        })),
        modifiedAt: new Date().toISOString(),
      })
    },
    swapTypes: (ids, type, factory) => {
      const project = get().project
      if (!project) return
      commit(mapObjects(project, ids, (obj) => factory(obj, type)))
    },
    setThumbnail: (dataUrl) => {
      const project = get().project
      if (!project) return
      set({ project: { ...project, thumbnail: dataUrl } })
    },
  }
})

export function activePage(project: Project | null): Page | null {
  if (!project) return null
  return project.pages.find((page) => page.id === project.activePageId) ?? project.pages[0] ?? null
}

export function selectedObjects(project: Project | null, ids: string[]): DesignObject[] {
  const page = activePage(project)
  if (!page) return []
  return page.objects.filter((obj) => ids.includes(obj.id))
}
