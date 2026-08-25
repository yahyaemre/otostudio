import { useEditorStore } from '@/store/editor-store'
import { useProjectStore } from '@/store/project-store'
import { UiButton } from '@/components/ui/button'
import { GRID_PRESETS } from '@/data/screen-presets'
import { getCanvasEngine } from '@/lib/canvas/registry'

const ZOOMS = [0.25, 0.5, 0.75, 1, 1.5, 2]

export function StatusBar() {
  const project = useProjectStore((s) => s.project)
  const zoom = useEditorStore((s) => s.zoom)
  const setZoom = useEditorStore((s) => s.setZoom)
  const deviceFrame = useEditorStore((s) => s.deviceFrame)
  const gridSize = useEditorStore((s) => s.gridSize)
  const snapToGrid = useEditorStore((s) => s.snapToGrid)
  const showGrid = useEditorStore((s) => s.showGrid)
  const showTouchTargets = useEditorStore((s) => s.showTouchTargets)
  const previewSurface = useEditorStore((s) => s.previewSurface)
  const patchSettings = useEditorStore((s) => s.patchSettings)
  const viewLocked = deviceFrame !== 'none'
  if (!project) return null
  return (
    <footer className="flex h-9 items-center gap-2 border-t border-line bg-cream px-3 text-[12px] text-muted">
      <span>
        {project.canvasWidth} × {project.canvasHeight}
      </span>
      <div className="h-4 w-px bg-line" />
      {viewLocked ? (
        <span className="text-ink">Device preview locked</span>
      ) : (
        <>
          {ZOOMS.map((value) => (
            <button
              key={value}
              className={zoom === value ? 'text-ink font-medium' : 'hover:text-ink'}
              onClick={() => setZoom(value)}
            >
              {Math.round(value * 100)}%
            </button>
          ))}
          <UiButton
            size="sm"
            variant="ghost"
            onClick={() => {
              const engine = getCanvasEngine()
              const host = document.querySelector('[data-canvas-host]') as HTMLElement | null
              if (!engine || !host) return
              const z = engine.fit(host.clientWidth, host.clientHeight, project.canvasWidth, project.canvasHeight)
              setZoom(Number(z.toFixed(2)))
            }}
          >
            Fit
          </UiButton>
        </>
      )}
      <div className="h-4 w-px bg-line" />
      <span>Grid</span>
      {GRID_PRESETS.map((n) => (
        <button
          key={n}
          className={gridSize === n ? 'text-ink font-medium' : ''}
          onClick={() => patchSettings({ gridSize: n })}
        >
          {n}
        </button>
      ))}
      <label className="ml-2 flex items-center gap-1">
        <input
          type="checkbox"
          checked={snapToGrid}
          onChange={(e) => patchSettings({ snapToGrid: e.target.checked })}
        />
        Snap
      </label>
      <label className="flex items-center gap-1">
        <input
          type="checkbox"
          checked={showGrid}
          onChange={(e) => patchSettings({ showGrid: e.target.checked })}
        />
        Show grid
      </label>
      <label className="flex items-center gap-1">
        <input
          type="checkbox"
          checked={showTouchTargets}
          onChange={(e) => patchSettings({ showTouchTargets: e.target.checked })}
        />
        Touch
      </label>
      <div className="ml-auto flex gap-1">
        <UiButton
          size="sm"
          variant={previewSurface === 'light' ? 'primary' : 'quiet'}
          onClick={() => {
            patchSettings({ previewSurface: 'light' })
            useProjectStore.getState().setBackground({
              kind: 'solid',
              color: '#F3EFE8',
              color2: '#FFFCF8',
              imageSrc: null,
            })
          }}
        >
          Light panel
        </UiButton>
        <UiButton
          size="sm"
          variant={previewSurface === 'dark' ? 'primary' : 'quiet'}
          onClick={() => {
            patchSettings({ previewSurface: 'dark' })
            useProjectStore.getState().setBackground({
              kind: 'solid',
              color: '#161310',
              color2: '#221E1A',
              imageSrc: null,
            })
          }}
        >
          Dark panel
        </UiButton>
      </div>
    </footer>
  )
}
