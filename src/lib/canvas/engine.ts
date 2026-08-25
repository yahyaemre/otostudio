import {
  ActiveSelection,
  Canvas,
  FabricObject,
  Point,
  StaticCanvas,
  util,
} from 'fabric'
import { buildFabricObject } from '@/lib/canvas/render-object'
import type { CanvasBackground, DesignObject, EditorStateMode } from '@/types'

export type EngineHandlers = {
  onSelect: (ids: string[]) => void
  onTransformEnd: (
    updates: Array<{ id: string; x: number; y: number; width: number; height: number; rotation: number }>,
  ) => void
}

function otId(obj: FabricObject | undefined): string | null {
  if (!obj) return null
  const id = (obj as FabricObject & { otId?: string }).otId
  return id ?? null
}

function sameIdSet(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false
  const set = new Set(a)
  return b.every((id) => set.has(id))
}

function sceneTransform(obj: FabricObject) {
  const { translateX, translateY, scaleX, scaleY, angle } = util.qrDecompose(obj.calcTransformMatrix())
  const width = Math.max(8, Math.abs((obj.width ?? 0) * scaleX))
  const height = Math.max(8, Math.abs((obj.height ?? 0) * scaleY))
  return {
    x: Math.round(translateX - width / 2),
    y: Math.round(translateY - height / 2),
    width: Math.round(width),
    height: Math.round(height),
    rotation: Math.round(angle),
  }
}

export class CanvasEngine {
  canvas: Canvas
  private mode: EditorStateMode = 'normal'
  private rebuilding = false
  private lock = 0
  private userDrag = false
  private viewLocked = false
  private disposed = false
  private handlers: EngineHandlers
  private background: CanvasBackground = {
    kind: 'solid',
    color: '#161310',
    color2: '#221E1A',
    imageSrc: null,
  }

  constructor(el: HTMLCanvasElement, handlers: EngineHandlers) {
    this.handlers = handlers
    this.canvas = new Canvas(el, {
      preserveObjectStacking: true,
      selection: true,
      fireRightClick: true,
      stopContextMenu: true,
      backgroundColor: this.background.color,
      allowTouchScrolling: false,
    })
    this.bind()
  }

  private withLock(fn: () => void) {
    this.lock += 1
    try {
      fn()
    } finally {
      this.lock -= 1
    }
  }

  private bind() {
    this.canvas.on('selection:created', () => this.emitSelect())
    this.canvas.on('selection:updated', () => this.emitSelect())
    this.canvas.on('selection:cleared', () => {
      if (this.rebuilding || this.lock > 0) return
      this.handlers.onSelect([])
    })
    this.canvas.on('mouse:down', () => {
      this.userDrag = true
    })
    this.canvas.on('mouse:up', () => {
      window.setTimeout(() => {
        this.userDrag = false
      }, 0)
    })
    this.canvas.on('object:modified', (e) => {
      if (this.rebuilding || this.lock > 0 || !this.userDrag) return
      this.userDrag = false
      const target = e.target
      if (!target) return
      const updates: Array<{
        id: string
        x: number
        y: number
        width: number
        height: number
        rotation: number
      }> = []
      const collect = (obj: FabricObject) => {
        const id = otId(obj)
        if (!id) return
        updates.push({ id, ...sceneTransform(obj) })
      }
      if (target instanceof ActiveSelection) {
        target.getObjects().forEach(collect)
      } else {
        collect(target)
      }
      if (updates.length) this.handlers.onTransformEnd(updates)
    })
  }

  private emitSelect() {
    if (this.rebuilding || this.lock > 0) return
    const active = this.canvas.getActiveObject()
    if (!active) {
      this.handlers.onSelect([])
      return
    }
    if (active instanceof ActiveSelection) {
      this.handlers.onSelect(active.getObjects().map(otId).filter((id): id is string => Boolean(id)))
      return
    }
    const id = otId(active)
    this.handlers.onSelect(id ? [id] : [])
  }

  setBackground(bg: CanvasBackground) {
    this.background = bg
    this.withLock(() => {
      this.canvas.backgroundColor = bg.color
      this.canvas.requestRenderAll()
    })
  }

  setMode(mode: EditorStateMode) {
    this.mode = mode
  }

  async rebuild(objects: DesignObject[], mode: EditorStateMode = this.mode) {
    if (this.disposed) return
    this.lock += 1
    this.rebuilding = true
    this.mode = mode
    try {
      const selected = this.getSelectedIds()
      this.canvas.discardActiveObject()
      this.canvas.clear()
      this.canvas.backgroundColor = this.background.color
      const visible = objects.filter((obj) => !obj.hidden)
      for (const obj of visible) {
        if (this.disposed) return
        const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1
        const group = await buildFabricObject(obj, mode, Math.max(2, Math.round(dpr * 2)))
        if (this.disposed) return
        this.canvas.add(group)
      }
      this.rebuilding = false
      if (selected.length) this.select(selected)
      this.canvas.requestRenderAll()
    } finally {
      this.rebuilding = false
      this.lock -= 1
    }
  }

  select(ids: string[]) {
    if (this.rebuilding || this.userDrag) return
    if (sameIdSet(this.getSelectedIds(), ids)) return
    this.withLock(() => {
      const matches = this.canvas.getObjects().filter((obj) => {
        const id = otId(obj)
        return id !== null && ids.includes(id)
      })
      this.canvas.discardActiveObject()
      if (matches.length === 1) this.canvas.setActiveObject(matches[0]!)
      else if (matches.length > 1) {
        const sel = new ActiveSelection(matches, { canvas: this.canvas })
        this.canvas.setActiveObject(sel)
      }
      this.canvas.requestRenderAll()
    })
  }

  getSelectedIds(): string[] {
    const active = this.canvas.getActiveObject()
    if (!active) return []
    if (active instanceof ActiveSelection) {
      return active.getObjects().map(otId).filter((id): id is string => Boolean(id))
    }
    const id = otId(active)
    return id ? [id] : []
  }

  setViewLocked(locked: boolean) {
    this.viewLocked = locked
  }

  setZoom(zoom: number, cx?: number, cy?: number) {
    if (this.viewLocked) return
    this.withLock(() => {
      const point = new Point(cx ?? this.canvas.getWidth() / 2, cy ?? this.canvas.getHeight() / 2)
      this.canvas.zoomToPoint(point, zoom)
      this.canvas.requestRenderAll()
    })
  }

  getZoom(): number {
    return this.canvas.getZoom()
  }

  panBy(dx: number, dy: number) {
    if (this.viewLocked) return
    this.canvas.relativePan(new Point(dx, dy))
  }

  fit(viewW: number, viewH: number, canvasW: number, canvasH: number) {
    if (this.viewLocked) return this.getZoom()
    const zoom = Math.min(viewW / canvasW, viewH / canvasH, 1) * 0.92
    this.canvas.setViewportTransform([zoom, 0, 0, zoom, (viewW - canvasW * zoom) / 2, (viewH - canvasH * zoom) / 2])
    this.canvas.requestRenderAll()
    return zoom
  }

  fitExact(viewW: number, viewH: number, canvasW: number, canvasH: number) {
    const zoom = Math.min(viewW / canvasW, viewH / canvasH)
    this.canvas.setViewportTransform([zoom, 0, 0, zoom, 0, 0])
    this.canvas.requestRenderAll()
    return zoom
  }

  resize(width: number, height: number) {
    if (this.canvas.getWidth() === width && this.canvas.getHeight() === height) return
    this.withLock(() => {
      this.canvas.setDimensions({ width, height })
    })
  }

  dispose() {
    this.disposed = true
    this.canvas.dispose()
  }

  async toDataUrl(opts: {
    multiplier?: number
    format?: 'png' | 'jpeg'
    quality?: number
    transparent?: boolean
    width: number
    height: number
  }): Promise<string> {
    const prev = this.canvas.backgroundColor
    if (opts.transparent) this.canvas.backgroundColor = 'rgba(0,0,0,0)'
    for (const obj of this.canvas.getObjects()) disableObjectCaching(obj)
    const url = this.canvas.toDataURL({
      format: opts.format === 'jpeg' ? 'jpeg' : 'png',
      quality: opts.quality ?? 0.92,
      multiplier: opts.multiplier ?? 3,
      enableRetinaScaling: false,
      left: 0,
      top: 0,
      width: opts.width,
      height: opts.height,
    })
    this.canvas.backgroundColor = prev
    this.canvas.requestRenderAll()
    return url
  }

  toSvg(width: number, height: number): string {
    return this.canvas.toSVG({
      width: String(width),
      height: String(height),
      viewBox: { x: 0, y: 0, width, height },
    })
  }
}

export async function renderObjectPng(
  obj: DesignObject,
  mode: EditorStateMode,
  multiplier = 3,
  transparent = true,
): Promise<string> {
  const scale = Math.max(1, multiplier)
  const width = Math.round(obj.width * scale)
  const height = Math.round(obj.height * scale)
  const el = document.createElement('canvas')
  const canvas = new StaticCanvas(el, {
    width,
    height,
    backgroundColor: transparent ? 'rgba(0,0,0,0)' : '#161310',
    enableRetinaScaling: false,
    imageSmoothingEnabled: true,
    renderOnAddRemove: false,
  })
  canvas.setZoom(scale)
  const ctx = canvas.getContext()
  if (ctx && 'imageSmoothingQuality' in ctx) ctx.imageSmoothingQuality = 'high'
  const clone = { ...obj, x: 0, y: 0, rotation: 0, hidden: false }
  const group = await buildFabricObject(clone, mode, Math.max(4, scale))
  disableObjectCaching(group)
  canvas.add(group)
  canvas.renderAll()
  const url = canvas.toDataURL({
    format: 'png',
    multiplier: 1,
    enableRetinaScaling: false,
  })
  canvas.dispose()
  return url
}

export async function renderObjectSvg(obj: DesignObject, mode: EditorStateMode): Promise<string> {
  const el = document.createElement('canvas')
  const canvas = new StaticCanvas(el, {
    width: obj.width,
    height: obj.height,
    backgroundColor: 'rgba(0,0,0,0)',
    enableRetinaScaling: false,
  })
  const group = await buildFabricObject({ ...obj, x: 0, y: 0, rotation: 0, hidden: false }, mode, 4)
  disableObjectCaching(group)
  canvas.add(group)
  canvas.renderAll()
  const svg = canvas.toSVG({
    width: String(obj.width),
    height: String(obj.height),
    viewBox: { x: 0, y: 0, width: obj.width, height: obj.height },
  })
  canvas.dispose()
  return svg
}

function disableObjectCaching(obj: FabricObject) {
  obj.objectCaching = false
  obj.dirty = true
  const nested = obj as FabricObject & { getObjects?: () => FabricObject[] }
  nested.getObjects?.().forEach(disableObjectCaching)
}
