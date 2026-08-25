import { useEffect, useRef } from 'react'
import { CanvasEngine } from '@/lib/canvas/engine'
import { setCanvasEngine } from '@/lib/canvas/registry'
import { takeDragObject } from '@/lib/dnd'
import { formatPx } from '@/lib/preview/device-frames'
import { useEditorStore } from '@/store/editor-store'
import { activePage, selectedObjects, useProjectStore } from '@/store/project-store'
import { useUiStore } from '@/store/ui-store'
import type { DesignObject } from '@/types'
import { cn } from '@/utils/cn'

export function EditorCanvas({ framed = false }: { framed?: boolean }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const engineRef = useRef<CanvasEngine | null>(null)
  const framedRef = useRef(framed)
  framedRef.current = framed

  const showGrid = useEditorStore((s) => s.showGrid)
  const showRulers = useEditorStore((s) => s.showRulers)
  const gridSize = useEditorStore((s) => s.gridSize)
  const zoom = useEditorStore((s) => s.zoom)
  const setZoom = useEditorStore((s) => s.setZoom)
  const preview = useEditorStore((s) => s.preview)
  const canvasWidth = useProjectStore((s) => s.project?.canvasWidth ?? 0)
  const canvasHeight = useProjectStore((s) => s.project?.canvasHeight ?? 0)
  const selectedIds = useEditorStore((s) => s.selectedIds)
  const project = useProjectStore((s) => s.project)
  const selected = selectedObjects(project, selectedIds)
  const rulers = showRulers && !framed

  useEffect(() => {
    const el = canvasRef.current
    const host = hostRef.current
    if (!el || !host) return

    const engine = new CanvasEngine(el, {
      onSelect: (ids) => {
        if (!useEditorStore.getState().preview) {
          useEditorStore.getState().setSelectedIds(ids)
        }
      },
      onTransformEnd: (updates) => {
        const grid = useEditorStore.getState().snapToGrid ? useEditorStore.getState().gridSize : false
        useProjectStore.getState().transform(updates, grid)
      },
    })
    engineRef.current = engine
    engine.setViewLocked(framedRef.current)
    setCanvasEngine(engine)

    let lastObjects: DesignObject[] | null = null
    let lastMode = ''
    let lastPreview = false
    let lastPressed = ''
    let lastBg = ''
    let lastSelected = ''
    let lastHostW = 0
    let lastHostH = 0
    let syncing = false

    const applyLockedView = () => {
      const project = useProjectStore.getState().project
      if (!project || !framedRef.current) return
      const w = host.clientWidth
      const h = host.clientHeight
      if (w < 2 || h < 2) return
      engine.resize(w, h)
      const z = engine.fitExact(w, h, project.canvasWidth, project.canvasHeight)
      useEditorStore.getState().setZoom(Number(z.toFixed(4)))
    }

    const sync = () => {
      if (syncing) return
      const project = useProjectStore.getState().project
      const editor = useEditorStore.getState()
      const page = activePage(project)
      if (!project || !page) return

      const selectedKey = editor.selectedIds.join('|')
      const pressedKey = editor.pressedPreviewIds.join('|')
      const objectsChanged = lastObjects !== page.objects
      const visualChanged =
        objectsChanged ||
        lastMode !== editor.stateMode ||
        lastPreview !== editor.preview ||
        lastPressed !== pressedKey ||
        lastBg !== project.background.color

      if (visualChanged) {
        lastObjects = page.objects
        lastMode = editor.stateMode
        lastPreview = editor.preview
        lastPressed = pressedKey
        lastBg = project.background.color
        syncing = true
        engine.setBackground(project.background)
        const pressed = new Set(editor.pressedPreviewIds)
        const next = page.objects.map((obj) =>
          editor.preview && pressed.has(obj.id)
            ? { ...obj, states: { ...obj.states, normal: obj.states.pressed } }
            : obj,
        )
        void engine.rebuild(next, editor.preview ? 'normal' : editor.stateMode).finally(() => {
          syncing = false
        })
        lastSelected = selectedKey
        return
      }

      if (lastSelected !== selectedKey && !editor.preview) {
        lastSelected = selectedKey
        engine.select(editor.selectedIds)
      }
    }

    const unsubProject = useProjectStore.subscribe(sync)
    const unsubEditor = useEditorStore.subscribe(sync)
    sync()

    const ro = new ResizeObserver(() => {
      const w = host.clientWidth
      const h = host.clientHeight
      if (w === lastHostW && h === lastHostH) return
      lastHostW = w
      lastHostH = h
      if (framedRef.current) {
        applyLockedView()
        return
      }
      engine.resize(w, h)
    })
    ro.observe(host)
    lastHostW = host.clientWidth
    lastHostH = host.clientHeight
    if (framedRef.current) applyLockedView()
    else engine.resize(host.clientWidth, host.clientHeight)

    const onWheel = (e: WheelEvent) => {
      if (!framedRef.current) return
      e.preventDefault()
      e.stopPropagation()
    }
    host.addEventListener('wheel', onWheel, { passive: false })

    return () => {
      host.removeEventListener('wheel', onWheel)
      unsubProject()
      unsubEditor()
      ro.disconnect()
      engine.dispose()
      engineRef.current = null
      setCanvasEngine(null)
    }
  }, [])

  useEffect(() => {
    engineRef.current?.setViewLocked(framed)
  }, [framed])

  useEffect(() => {
    if (framed) return
    engineRef.current?.setZoom(zoom)
  }, [zoom, framed])

  return (
    <div className={cn('relative overflow-hidden', framed ? 'h-full w-full bg-[#111]' : 'min-w-0 flex-1 bg-[#cfc6ba]')}>
      {rulers && canvasWidth ? <Rulers width={canvasWidth} height={canvasHeight} zoom={zoom} /> : null}
      <div
        ref={hostRef}
        className={cn('absolute inset-0', rulers && 'top-6 left-6')}
        data-canvas-host={framed ? 'locked' : ''}
        onWheel={(e) => {
          if (framed || (!e.metaKey && !e.ctrlKey)) return
          e.preventDefault()
          const next = Math.min(4, Math.max(0.1, zoom + (e.deltaY > 0 ? -0.08 : 0.08)))
          setZoom(Number(next.toFixed(2)))
        }}
        onContextMenu={(e) => {
          e.preventDefault()
          useUiStore.getState().setContextMenu({ x: e.clientX, y: e.clientY })
        }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          const obj = takeDragObject()
          const project = useProjectStore.getState().project
          if (!obj || !project || !hostRef.current) return
          const rect = hostRef.current.getBoundingClientRect()
          const engine = engineRef.current
          const zoomNow = engine?.getZoom() ?? 1
          const vpt = engine?.canvas.viewportTransform ?? [1, 0, 0, 1, 0, 0]
          obj.x = (e.clientX - rect.left - vpt[4]) / zoomNow
          obj.y = (e.clientY - rect.top - vpt[5]) / zoomNow
          useProjectStore.getState().addObject(obj)
          useEditorStore.getState().setSelectedIds([obj.id])
        }}
        onClick={(e) => {
          if (!preview) return
          const engine = engineRef.current
          if (!engine) return
          const { target } = engine.canvas.findTarget(e.nativeEvent)
          const id = target ? (target as { otId?: string }).otId : null
          if (id) useEditorStore.getState().togglePressedPreview(id)
        }}
      >
        {showGrid && canvasWidth ? (
          <div
            className="pointer-events-none absolute inset-0 opacity-50"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(28,25,22,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(28,25,22,0.08) 1px, transparent 1px)',
              backgroundSize: `${gridSize * zoom}px ${gridSize * zoom}px`,
            }}
          />
        ) : null}
        {framed ? null : (
          <div
            className="pointer-events-none absolute"
            style={{
              width: canvasWidth,
              height: canvasHeight,
              boxShadow: '0 18px 50px rgba(28,25,22,0.18)',
            }}
          />
        )}
        <canvas ref={canvasRef} className="absolute inset-0" />
        {selected.length > 0 && !preview && !framed ? (
          <MeasureHud objects={selected} zoom={engineRef.current?.getZoom() ?? zoom} engine={engineRef.current} />
        ) : null}
      </div>
    </div>
  )
}

function MeasureHud({
  objects,
  zoom,
  engine,
}: {
  objects: DesignObject[]
  zoom: number
  engine: CanvasEngine | null
}) {
  const vpt = engine?.canvas.viewportTransform ?? [1, 0, 0, 1, 0, 0]
  return (
    <>
      {objects.map((obj) => {
        const left = obj.x * zoom + vpt[4]
        const top = obj.y * zoom + vpt[5]
        return (
          <div
            key={obj.id}
            className="pointer-events-none absolute z-20"
            style={{ left, top, width: obj.width * zoom, height: obj.height * zoom }}
          >
            <div className="absolute -top-5 left-0 whitespace-nowrap rounded-[4px] bg-ink px-1.5 py-0.5 text-[10px] text-cream">
              {obj.name} · {formatPx(obj.x)}, {formatPx(obj.y)} · {Math.round(obj.width)}×{Math.round(obj.height)}
            </div>
            <div className="absolute inset-0 rounded-[4px] border border-accent/80" />
          </div>
        )
      })}
    </>
  )
}

function Rulers({ width, height, zoom }: { width: number; height: number; zoom: number }) {
  const step = zoom < 0.5 ? 100 : zoom < 1 ? 50 : 25
  const ticksX = Array.from({ length: Math.ceil(width / step) + 1 }, (_, i) => i * step)
  const ticksY = Array.from({ length: Math.ceil(height / step) + 1 }, (_, i) => i * step)
  return (
    <>
      <div className="absolute left-6 right-0 top-0 z-10 h-6 overflow-hidden border-b border-line bg-[#ebe4da] text-[9px] text-muted">
        {ticksX.map((n) => (
          <span key={n} className="absolute top-1" style={{ left: n * zoom }}>
            {n}
          </span>
        ))}
      </div>
      <div className="absolute bottom-0 left-0 top-6 z-10 w-6 overflow-hidden border-r border-line bg-[#ebe4da] text-[9px] text-muted">
        {ticksY.map((n) => (
          <span key={n} className="absolute left-0.5" style={{ top: n * zoom }}>
            {n}
          </span>
        ))}
      </div>
    </>
  )
}
