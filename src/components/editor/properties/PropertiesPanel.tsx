import { QUICK_STYLES } from '@/data/quick-styles'
import { SCREEN_PRESETS, SIZE_PRESETS } from '@/data/screen-presets'
import { ATEN_TARGETS, formatPx, mapRect } from '@/lib/preview/device-frames'
import { ColorField, Field, SelectInput, TextInput } from '@/components/ui/field'
import { UiButton } from '@/components/ui/button'
import { swapType } from '@/lib/components/factory'
import { checkDesign } from '@/lib/validation/check'
import { useEditorStore } from '@/store/editor-store'
import { useLibraryStore } from '@/store/library-store'
import { activePage, selectedObjects, useProjectStore } from '@/store/project-store'
import type { ComponentType, DesignObject, EditorStateMode, SurfaceKind, TokenColorKey } from '@/types'
import { formatHsl, formatRgb } from '@/utils/color'
import { useState } from 'react'

const TYPES: ComponentType[] = [
  'button',
  'icon-button',
  'text-button',
  'label',
  'toggle',
  'slider',
  'status',
  'value',
  'divider',
  'card',
  'progress',
  'image',
]

function mixed<T>(items: T[], pick: (item: T) => string | number): string {
  if (!items.length) return ''
  const first = pick(items[0]!)
  return items.every((item) => pick(item) === first) ? String(first) : 'Mixed'
}

export function PropertiesPanel() {
  const project = useProjectStore((s) => s.project)
  const ids = useEditorStore((s) => s.selectedIds)
  const objects = selectedObjects(project, ids)

  if (!project) return null
  if (!objects.length) return <CanvasProps />
  return <ObjectProps key={ids.join(',')} objects={objects} />
}

function CanvasProps() {
  const project = useProjectStore((s) => s.project)!
  const updateMeta = useProjectStore((s) => s.updateMeta)
  const setBackground = useProjectStore((s) => s.setBackground)
  const patchTokenColor = useProjectStore((s) => s.patchTokenColor)
  const scaleDesign = useProjectStore((s) => s.scaleDesign)
  const page = activePage(project)
  const issues = checkDesign(page?.objects ?? [], { width: project.canvasWidth, height: project.canvasHeight }, project.tokens)
  const [scaleW, setScaleW] = useState(project.canvasWidth)
  const [scaleH, setScaleH] = useState(project.canvasHeight)

  return (
    <aside className="flex w-[300px] shrink-0 flex-col overflow-auto ot-scroll border-l border-line bg-cream p-3">
      <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Canvas</h2>
      <div className="grid grid-cols-2 gap-2">
        <Field label="Width (px)">
          <TextInput
            type="number"
            value={project.canvasWidth}
            onChange={(e) => updateMeta({ canvasWidth: Number(e.target.value) })}
          />
        </Field>
        <Field label="Height (px)">
          <TextInput
            type="number"
            value={project.canvasHeight}
            onChange={(e) => updateMeta({ canvasHeight: Number(e.target.value) })}
          />
        </Field>
      </div>
      <div className="mt-2 flex flex-wrap gap-1">
        {SCREEN_PRESETS.filter((item) => item.id !== 'custom').slice(0, 6).map((preset) => (
          <UiButton
            key={preset.id}
            size="sm"
            onClick={() => {
              updateMeta({ canvasWidth: preset.width, canvasHeight: preset.height })
              if (preset.id.startsWith('ipad')) {
                useEditorStore.getState().enterDeviceFrame(preset.id === 'ipad-portrait' ? 'ipad-portrait' : 'ipad-landscape')
              }
            }}
          >
            {preset.name.replace(' Landscape', '').replace(' Portrait', ' Port.')}
          </UiButton>
        ))}
      </div>
      <div className="mt-3">
        <ColorField
          label="Background"
          value={project.background.color}
          onChange={(color) => setBackground({ ...project.background, color, kind: 'solid' })}
        />
      </div>
      <h3 className="mt-5 mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Tokens</h3>
      {(Object.keys(project.tokens.colors) as TokenColorKey[]).map((key) => (
        <div key={key} className="mb-2">
          <ColorField label={key} value={project.tokens.colors[key]} onChange={(v) => patchTokenColor(key, v)} />
        </div>
      ))}
      <h3 className="mt-4 mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Scale entire design</h3>
      <div className="grid grid-cols-2 gap-2">
        <TextInput type="number" value={scaleW} onChange={(e) => setScaleW(Number(e.target.value))} />
        <TextInput type="number" value={scaleH} onChange={(e) => setScaleH(Number(e.target.value))} />
      </div>
      <UiButton className="mt-2" size="sm" onClick={() => scaleDesign(scaleW, scaleH)}>
        Scale
      </UiButton>
      <h3 className="mt-5 mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Design check</h3>
      <ul className="space-y-1 text-[12px]">
        {issues.map((issue) => (
          <li key={issue.id} className={issue.level === 'ok' ? 'text-ok' : 'text-warn'}>
            {issue.level === 'ok' ? '✓' : '⚠'} {issue.message}
          </li>
        ))}
      </ul>
    </aside>
  )
}

function ObjectProps({ objects }: { objects: DesignObject[] }) {
  const bulk = objects.length > 1
  const ids = objects.map((obj) => obj.id)
  const patchObjects = useProjectStore((s) => s.patchObjects)
  const patchState = useProjectStore((s) => s.patchState)
  const applyQuick = useProjectStore((s) => s.applyQuick)
  const applySavedStyle = useProjectStore((s) => s.applySavedStyle)
  const saveStyleFrom = useProjectStore((s) => s.saveStyleFrom)
  const autoPressed = useProjectStore((s) => s.autoPressed)
  const applyBindings = useProjectStore((s) => s.applyBindings)
  const swapTypes = useProjectStore((s) => s.swapTypes)
  const project = useProjectStore((s) => s.project)!
  const globalStyles = useLibraryStore((s) => s.globalStyles)
  const addStyle = useLibraryStore((s) => s.addStyle)
  const stateMode = useEditorStore((s) => s.stateMode)
  const setStateMode = useEditorStore((s) => s.setStateMode)
  const first = objects[0]!
  const style = first.states[stateMode]
  const [styleName, setStyleName] = useState('')
  const [pressedB, setPressedB] = useState(-0.12)
  const [pressedS, setPressedS] = useState(0.04)
  const [cols, setCols] = useState(4)
  const [gap, setGap] = useState(12)
  const gridLayout = useProjectStore((s) => s.gridLayout)
  const stack = useProjectStore((s) => s.stack)

  const num = (label: string, key: keyof DesignObject, step = 1) => (
    <Field label={label}>
      <TextInput
        type="number"
        step={step}
        value={mixed(objects, (o) => (o[key] as number) ?? 0)}
        onChange={(e) => patchObjects(ids, { [key]: Number(e.target.value) } as Partial<DesignObject>)}
      />
    </Field>
  )

  return (
    <aside className="flex w-[300px] shrink-0 flex-col overflow-auto ot-scroll border-l border-line bg-cream p-3">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
          {bulk ? `Bulk edit · ${objects.length}` : first.name}
        </h2>
      </div>
      {!bulk ? (
        <Field label="Name">
          <TextInput value={first.name} onChange={(e) => patchObjects(ids, { name: e.target.value, label: first.type === 'label' ? e.target.value : first.label })} />
        </Field>
      ) : null}
      <Field label="Label" className="mt-2">
        <TextInput value={mixed(objects, (o) => o.label)} onChange={(e) => patchObjects(ids, { label: e.target.value })} />
      </Field>
      <Field label="Change type" className="mt-2">
        <SelectInput
          value={mixed(objects, (o) => o.type)}
          onChange={(e) => swapTypes(ids, e.target.value as ComponentType, (obj, type) => swapType(obj, type, project.tokens))}
        >
          {TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </SelectInput>
      </Field>

      <h3 className="mt-4 mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Layout</h3>
      <div className="grid grid-cols-2 gap-2">
        {num('X (px)', 'x')}
        {num('Y (px)', 'y')}
        {num('W (px)', 'width')}
        {num('H (px)', 'height')}
        {num('Radius', 'radius')}
        {num('Pad', 'padding')}
        {num('Border', 'borderWidth')}
      </div>
      <AtenMap objects={objects} canvasWidth={project.canvasWidth} canvasHeight={project.canvasHeight} />
      <div className="mt-2 flex flex-wrap gap-1">
        {SIZE_PRESETS.map((preset) => (
          <UiButton
            key={preset.id}
            size="sm"
            onClick={() => patchObjects(ids, { width: preset.width, height: preset.height })}
          >
            {preset.name}
          </UiButton>
        ))}
      </div>
      {bulk ? (
        <div className="mt-3 rounded-[10px] border border-line p-2">
          <div className="mb-1 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-muted">Auto layout</div>
          <div className="grid grid-cols-2 gap-1">
            <TextInput type="number" value={cols} onChange={(e) => setCols(Number(e.target.value))} />
            <TextInput type="number" value={gap} onChange={(e) => setGap(Number(e.target.value))} />
          </div>
          <div className="mt-1 flex flex-wrap gap-1">
            <UiButton size="sm" onClick={() => gridLayout(ids, cols, gap)}>
              Grid
            </UiButton>
            <UiButton size="sm" onClick={() => stack(ids, 'horizontal', gap)}>
              H Stack
            </UiButton>
            <UiButton size="sm" onClick={() => stack(ids, 'vertical', gap)}>
              V Stack
            </UiButton>
          </div>
          <AlignRow ids={ids} />
        </div>
      ) : null}

      <h3 className="mt-4 mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">State</h3>
      <div className="mb-2 flex gap-1">
        {(['normal', 'pressed', 'disabled'] as EditorStateMode[]).map((mode) => (
          <UiButton key={mode} size="sm" variant={stateMode === mode ? 'primary' : 'quiet'} onClick={() => setStateMode(mode)}>
            {mode}
          </UiButton>
        ))}
      </div>
      <ColorField label={first.surface === 'glass' ? 'Tint' : 'Background'} value={style.background} onChange={(v) => patchState(ids, stateMode, { background: v })} />
      <div className="mt-2">
        <ColorField label="Text" value={style.textColor} onChange={(v) => patchState(ids, stateMode, { textColor: v })} />
      </div>
      <div className="mt-2">
        <ColorField label="Border" value={style.borderColor} onChange={(v) => patchState(ids, stateMode, { borderColor: v })} />
      </div>
      <div className="mt-2">
        <ColorField label="Icon" value={style.iconColor} onChange={(v) => patchState(ids, stateMode, { iconColor: v })} />
      </div>
      <Field label="Surface" className="mt-2">
        <SelectInput
          value={mixed(objects, (o) => o.surface ?? 'solid')}
          onChange={(e) => patchObjects(ids, { surface: e.target.value as SurfaceKind })}
        >
          <option value="solid">Solid</option>
          <option value="glass">Liquid glass</option>
        </SelectInput>
      </Field>
      <h3 className="mt-4 mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Inner border</h3>
      <p className="mb-2 text-[11px] text-muted">Outline on icon and text together.</p>
      <div className="grid grid-cols-2 gap-2">
        {num('Width', 'innerBorderWidth', 0.5)}
      </div>
      <div className="mt-2">
        <ColorField
          label="Color"
          value={first.innerBorderColor ?? '#FFFFFF'}
          onChange={(v) => patchObjects(ids, { innerBorderColor: v })}
        />
      </div>
      <p className="mt-1 text-[11px] text-muted">
        HEX {style.background} · RGB {formatRgb(style.background)} · HSL {formatHsl(style.background)}
      </p>
      <Field label="Bind background to token" className="mt-2">
        <SelectInput
          value={first.bindings.background ?? ''}
          onChange={(e) => applyBindings(ids, 'background', (e.target.value || null) as TokenColorKey | null)}
        >
          <option value="">None</option>
          {Object.keys(project.tokens.colors).map((key) => (
            <option key={key} value={key}>
              {key}
            </option>
          ))}
        </SelectInput>
      </Field>
      <div className="mt-3 rounded-[10px] border border-line p-2">
        <div className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-muted">Auto generate pressed</div>
        <div className="mt-1 grid grid-cols-2 gap-1">
          <Field label="Brightness">
            <TextInput type="number" step={0.01} value={pressedB} onChange={(e) => setPressedB(Number(e.target.value))} />
          </Field>
          <Field label="Saturation">
            <TextInput type="number" step={0.01} value={pressedS} onChange={(e) => setPressedS(Number(e.target.value))} />
          </Field>
        </div>
        <UiButton className="mt-2" size="sm" variant="primary" onClick={() => autoPressed(ids, pressedB, pressedS)}>
          Generate pressed
        </UiButton>
      </div>

      <h3 className="mt-4 mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Typography</h3>
      <div className="grid grid-cols-2 gap-2">
        {num('Size', 'fontSize')}
        {num('Weight', 'fontWeight')}
      </div>
      <Field label="Font" className="mt-2">
        <TextInput value={mixed(objects, (o) => o.fontFamily)} onChange={(e) => patchObjects(ids, { fontFamily: e.target.value })} />
      </Field>
      <Field label="Align" className="mt-2">
        <SelectInput
          value={mixed(objects, (o) => o.textAlign)}
          onChange={(e) => patchObjects(ids, { textAlign: e.target.value as DesignObject['textAlign'] })}
        >
          <option value="left">Left</option>
          <option value="center">Center</option>
          <option value="right">Right</option>
        </SelectInput>
      </Field>

      <h3 className="mt-4 mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Icon</h3>
      <div className="grid grid-cols-2 gap-2">
        {num('Icon size', 'iconSize')}
        <Field label="Position">
          <SelectInput
            value={mixed(objects, (o) => o.iconPosition)}
            onChange={(e) => patchObjects(ids, { iconPosition: e.target.value as DesignObject['iconPosition'] })}
          >
            <option value="left">Left</option>
            <option value="right">Right</option>
            <option value="top">Top</option>
            <option value="only">Only</option>
            <option value="none">None</option>
          </SelectInput>
        </Field>
      </div>

      {first.type === 'slider' || first.type === 'progress' ? (
        <>
          <h3 className="mt-4 mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Slider</h3>
          <div className="grid grid-cols-3 gap-2">
            {num('Min', 'min')}
            {num('Max', 'max')}
            {num('Value', 'value')}
          </div>
        </>
      ) : null}

      <h3 className="mt-4 mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Quick style</h3>
      <div className="flex flex-wrap gap-1">
        {QUICK_STYLES.map((stylePreset) => (
          <UiButton key={stylePreset.id} size="sm" onClick={() => applyQuick(ids, stylePreset.apply)}>
            {stylePreset.name}
          </UiButton>
        ))}
      </div>
      <h3 className="mt-4 mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Saved styles</h3>
      {[...project.styles, ...globalStyles].map((saved) => (
        <UiButton key={saved.id} size="sm" className="mb-1 w-full" onClick={() => applySavedStyle(ids, saved)}>
          {saved.name}
        </UiButton>
      ))}
      <div className="mt-2 flex gap-1">
        <TextInput placeholder="Style name" value={styleName} onChange={(e) => setStyleName(e.target.value)} />
        <UiButton
          size="sm"
          variant="primary"
          onClick={() => {
            const saved = saveStyleFrom(first.id, styleName || first.name)
            if (saved) void addStyle(saved)
            setStyleName('')
          }}
        >
          Save
        </UiButton>
      </div>
    </aside>
  )
}

function AlignRow({ ids }: { ids: string[] }) {
  const align = useProjectStore((s) => s.align)
  const distribute = useProjectStore((s) => s.distribute)
  return (
    <div className="mt-1 flex flex-wrap gap-1">
      <UiButton size="sm" onClick={() => align(ids, 'left')}>
        Left
      </UiButton>
      <UiButton size="sm" onClick={() => align(ids, 'centerX')}>
        Center
      </UiButton>
      <UiButton size="sm" onClick={() => align(ids, 'right')}>
        Right
      </UiButton>
      <UiButton size="sm" onClick={() => align(ids, 'top')}>
        Top
      </UiButton>
      <UiButton size="sm" onClick={() => align(ids, 'bottom')}>
        Bottom
      </UiButton>
      <UiButton size="sm" onClick={() => distribute(ids, 'horizontal')}>
        Dist H
      </UiButton>
      <UiButton size="sm" onClick={() => distribute(ids, 'vertical')}>
        Dist V
      </UiButton>
    </div>
  )
}

function AtenMap({
  objects,
  canvasWidth,
  canvasHeight,
}: {
  objects: DesignObject[]
  canvasWidth: number
  canvasHeight: number
}) {
  const first = objects[0]
  if (!first) return null
  return (
    <div className="mt-3 rounded-[10px] border border-line p-2">
      <div className="mb-1 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-muted">ATEN mapping</div>
      {ATEN_TARGETS.map((target) => {
        const mapped = mapRect(first, { width: canvasWidth, height: canvasHeight }, target)
        return (
          <div key={target.id} className="mb-1 font-mono text-[11px] text-muted">
            {target.name}: {formatPx(mapped.x)}, {formatPx(mapped.y)} · {mapped.width}×{mapped.height}
          </div>
        )
      })}
    </div>
  )
}
