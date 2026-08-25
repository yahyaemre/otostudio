import { useState } from 'react'
import { UiButton } from '@/components/ui/button'
import { Field, SelectInput, TextInput } from '@/components/ui/field'
import { Modal } from '@/components/ui/modal'
import { getCanvasEngine } from '@/lib/canvas/registry'
import { exportObjects, exportPageImage, exportPageSvg, exportZip, resolveExportObjects } from '@/lib/export/export'
import { exportProjectFile, saveProjectToFolder } from '@/lib/storage/filesystem'
import { useEditorStore } from '@/store/editor-store'
import { useProjectStore } from '@/store/project-store'
import { useUiStore } from '@/store/ui-store'
import type { ExportTarget } from '@/lib/export/export'

export function ExportModal() {
  const open = useUiStore((s) => s.exportOpen)
  const setOpen = useUiStore((s) => s.setExportOpen)
  const toast = useUiStore((s) => s.toast)
  const project = useProjectStore((s) => s.project)
  const selectedIds = useEditorStore((s) => s.selectedIds)
  const current = project
  const [format, setFormat] = useState<'png' | 'jpg' | 'svg' | 'json' | 'zip'>('png')
  const [target, setTarget] = useState<ExportTarget>('page')
  const [multiplier, setMultiplier] = useState(2)
  const [transparent, setTransparent] = useState(true)
  const [quality, setQuality] = useState(0.92)
  if (!open || !current) return null

  async function run() {
    const doc = useProjectStore.getState().project
    if (!doc) return
    const engine = getCanvasEngine()
    const objects = resolveExportObjects(doc, target, selectedIds)
    try {
      if (format === 'json') {
        await exportProjectFile(doc)
      } else if (format === 'zip') {
        await exportZip(doc, objects.length ? objects : doc.pages.flatMap((p) => p.objects), multiplier)
      } else if (format === 'svg') {
        if (target === 'page' && engine) exportPageSvg(engine, doc)
        else await exportObjects(doc, objects, 'svg', multiplier)
      } else if (engine && target === 'page') {
        await exportPageImage(engine, doc, format, multiplier, transparent, quality)
      } else {
        await exportObjects(doc, objects, 'png', multiplier)
      }
      toast('Export complete')
      setOpen(false)
    } catch {
      toast('Export failed')
    }
  }

  return (
    <Modal
      title="Export"
      onClose={() => setOpen(false)}
      footer={
        <>
          <UiButton onClick={() => setOpen(false)}>Cancel</UiButton>
          <UiButton variant="primary" onClick={() => void run()}>
            Export
          </UiButton>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-3">
        <Field label="Format">
          <SelectInput value={format} onChange={(e) => setFormat(e.target.value as typeof format)}>
            <option value="png">PNG</option>
            <option value="jpg">JPG</option>
            <option value="svg">SVG</option>
            <option value="zip">ZIP (all components)</option>
            <option value="json">Project JSON</option>
          </SelectInput>
        </Field>
        <Field label="Source">
          <SelectInput value={target} onChange={(e) => setTarget(e.target.value as ExportTarget)}>
            <option value="selection">Current selection</option>
            <option value="page">Current page</option>
            <option value="all">All components</option>
          </SelectInput>
        </Field>
        {(format === 'png' || format === 'jpg' || format === 'zip') && (
          <Field label="Scale">
            <SelectInput value={String(multiplier)} onChange={(e) => setMultiplier(Number(e.target.value))}>
              <option value="1">1×</option>
              <option value="2">2×</option>
              <option value="3">3×</option>
              <option value="4">4×</option>
            </SelectInput>
          </Field>
        )}
        {format === 'png' && (
          <label className="mt-5 flex items-center gap-2 text-[12px]">
            <input type="checkbox" checked={transparent} onChange={(e) => setTransparent(e.target.checked)} />
            Transparent background
          </label>
        )}
        {format === 'jpg' && (
          <Field label="Quality">
            <TextInput type="number" min={0.4} max={1} step={0.01} value={quality} onChange={(e) => setQuality(Number(e.target.value))} />
          </Field>
        )}
      </div>
      <UiButton
        className="mt-3"
        size="sm"
        onClick={async () => {
          const doc = useProjectStore.getState().project
          if (!doc) return
          const ok = await saveProjectToFolder(doc)
          toast(ok ? 'Saved to folder' : 'Folder save unavailable — downloaded JSON instead.')
          if (!ok) await exportProjectFile(doc)
        }}
      >
        Save to folder (File System Access)
      </UiButton>
    </Modal>
  )
}
