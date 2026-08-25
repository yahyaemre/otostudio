import { Icon } from '@iconify/react'
import { SCREEN_PRESETS } from '@/data/screen-presets'
import { createObject, fromPreset } from '@/lib/components/factory'
import { LIBRARY_CATEGORIES } from '@/data/device-profiles'
import { fileToAsset } from '@/lib/images/local'
import { ATEN_TARGETS, IPAD_FRAMES, formatPx, mapRect } from '@/lib/preview/device-frames'
import { UiButton } from '@/components/ui/button'
import { useEditorStore } from '@/store/editor-store'
import { selectedObjects, useProjectStore } from '@/store/project-store'
import { useUiStore } from '@/store/ui-store'
import type { DeviceFrame } from '@/types'

const QUICK_ICONS = (LIBRARY_CATEGORIES.find((c) => c.id === 'icon-buttons')?.items ?? []).slice(0, 10)

export function IpadInspector({ frame }: { frame: Exclude<DeviceFrame, 'none'> }) {
  const project = useProjectStore((s) => s.project)
  const ids = useEditorStore((s) => s.selectedIds)
  const objects = selectedObjects(project, ids)
  const scaleDesign = useProjectStore((s) => s.scaleDesign)
  const addObject = useProjectStore((s) => s.addObject)
  const toast = useUiStore((s) => s.toast)
  const preset = IPAD_FRAMES[frame]
  if (!project) return null

  const first = objects[0]
  const aten = ATEN_TARGETS[0]!
  const mapped = first
    ? mapRect(first, { width: project.canvasWidth, height: project.canvasHeight }, aten)
    : null

  function place(obj: ReturnType<typeof createObject>) {
    obj.x = project!.canvasWidth / 2 - obj.width / 2
    obj.y = project!.canvasHeight / 2 - obj.height / 2
    addObject(obj)
    useEditorStore.getState().setSelectedIds([obj.id])
  }

  return (
    <aside className="flex w-[280px] shrink-0 flex-col overflow-auto ot-scroll border-l border-[#2f2b27] bg-[#1c1916] p-3 text-[#f4efe8]">
      <h2 className="mb-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#a79e94]">iPad layout</h2>
      <p className="mb-3 text-[12.5px]">
        {preset.name}
        <span className="mt-0.5 block text-[12px] text-[#a79e94]">
          {preset.width} × {preset.height} px
        </span>
      </p>

      <h3 className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#a79e94]">Add to canvas</h3>
      <div className="mb-2 flex flex-wrap gap-1">
        <UiButton size="sm" onClick={() => place(createObject('icon-button', project.tokens, { label: 'Icon' }))}>
          Icon
        </UiButton>
        <UiButton size="sm" onClick={() => place(createObject('button', project.tokens, { label: 'Button' }))}>
          Button
        </UiButton>
        <UiButton size="sm" onClick={() => place(createObject('label', project.tokens, { label: 'Label' }))}>
          Label
        </UiButton>
        <label className="inline-flex h-7 cursor-pointer items-center rounded-[10px] border border-[#3a342e] bg-[#2a2622] px-2.5 text-[12px]">
          Image
          <input
            type="file"
            accept="image/png,image/jpeg,image/svg+xml,image/webp"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0]
              if (!file) return
              const asset = await fileToAsset(file)
              useProjectStore.getState().addAsset(asset)
              place(
                createObject('image', project.tokens, {
                  label: file.name,
                  name: file.name,
                  src: asset.src,
                }),
              )
            }}
          />
        </label>
      </div>
      <div className="mb-3 grid grid-cols-5 gap-1">
        {QUICK_ICONS.map((item) => (
          <button
            key={item.id}
            title={item.label}
            className="flex h-9 items-center justify-center rounded-[8px] border border-[#3a342e] bg-[#2a2622] text-[10px] text-[#f4efe8] hover:border-accent"
            style={item.fill ? { background: item.fill } : undefined}
            onClick={() => place(fromPreset(item, project.tokens))}
          >
            {item.icon ? <Icon icon={item.icon} width={16} color={item.fill ? '#FFFFFF' : '#F4EFE8'} /> : item.label.slice(0, 1)}
          </button>
        ))}
      </div>

      <h3 className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#a79e94]">Selected · px</h3>
      {first ? (
        <div className="mb-3 rounded-[10px] border border-[#3a342e] bg-[#241f1c] p-2 font-mono text-[12px] leading-5">
          <div className="mb-1 truncate font-sans text-[12.5px] text-[#f4efe8]">{first.name}</div>
          <div>X {formatPx(first.x)}</div>
          <div>Y {formatPx(first.y)}</div>
          <div>W {formatPx(first.width)}</div>
          <div>H {formatPx(first.height)}</div>
          {objects.length > 1 ? <div className="mt-1 text-[#a79e94]">{objects.length} selected</div> : null}
        </div>
      ) : (
        <p className="mb-3 text-[12px] text-[#a79e94]">Select a control to see coordinates.</p>
      )}

      <h3 className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#a79e94]">
        {aten.name} · {aten.width}×{aten.height}
      </h3>
      {mapped && first ? (
        <div className="mb-3 rounded-[10px] border border-[#3a342e] bg-[#241f1c] p-2 font-mono text-[12px] leading-5">
          <div>X {formatPx(mapped.x)}</div>
          <div>Y {formatPx(mapped.y)}</div>
          <div>W {formatPx(mapped.width)}</div>
          <div>H {formatPx(mapped.height)}</div>
        </div>
      ) : (
        <p className="mb-3 text-[12px] text-[#a79e94]">Mapped size after Adapt.</p>
      )}

      <div className="flex flex-col gap-1">
        {ATEN_TARGETS.map((target) => (
          <UiButton
            key={target.id}
            size="sm"
            variant="primary"
            onClick={() => {
              scaleDesign(target.width, target.height)
              useEditorStore.getState().setDeviceFrame('none')
              toast(`Scaled to ${target.name} (${target.width}×${target.height} px)`)
            }}
          >
            Adapt to {target.name}
          </UiButton>
        ))}
        {SCREEN_PRESETS.filter((item) => item.id.startsWith('ipad')).map((item) => (
          <UiButton
            key={item.id}
            size="sm"
            onClick={() => {
              const next = item.id === 'ipad-portrait' ? 'ipad-portrait' : 'ipad-landscape'
              useEditorStore.getState().enterDeviceFrame(next)
            }}
          >
            Switch {item.name.replace('iPad ', '')}
          </UiButton>
        ))}
      </div>
    </aside>
  )
}
