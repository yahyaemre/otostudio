import JSZip from 'jszip'
import { renderObjectPng, renderObjectSvg, type CanvasEngine } from '@/lib/canvas/engine'
import type { DesignObject, Project } from '@/types'
import { dataUrlToBlob, downloadBlob, downloadDataUrl } from '@/utils/download'
import { exportFileName, slugify, uniqueSlug } from '@/utils/slug'

export type ExportTarget = 'selection' | 'page' | 'all'
export type ExportFormat = 'png' | 'jpg' | 'svg' | 'json' | 'project'

function objectsFor(project: Project, target: ExportTarget, selectedIds: string[]): DesignObject[] {
  const page = project.pages.find((item) => item.id === project.activePageId)
  const current = page?.objects ?? []
  if (target === 'selection') return current.filter((obj) => selectedIds.includes(obj.id))
  if (target === 'page') return current
  return project.pages.flatMap((item) => item.objects)
}

export async function exportPageImage(
  engine: CanvasEngine,
  project: Project,
  format: 'png' | 'jpg',
  multiplier: number,
  transparent: boolean,
  quality = 0.92,
): Promise<void> {
  const url = await engine.toDataUrl({
    format: format === 'jpg' ? 'jpeg' : 'png',
    multiplier,
    transparent: format === 'png' && transparent,
    quality,
    width: project.canvasWidth,
    height: project.canvasHeight,
  })
  downloadDataUrl(url, exportFileName([project.name, pageName(project), format], format === 'jpg' ? 'jpg' : 'png'))
}

export function exportPageSvg(engine: CanvasEngine, project: Project): void {
  const svg = engine.toSvg(project.canvasWidth, project.canvasHeight)
  downloadBlob(new Blob([svg], { type: 'image/svg+xml' }), exportFileName([project.name, pageName(project)], 'svg'))
}

function pageName(project: Project): string {
  return project.pages.find((page) => page.id === project.activePageId)?.name ?? 'page'
}

export async function exportObjects(
  project: Project,
  objects: DesignObject[],
  format: 'png' | 'svg',
  multiplier = 3,
): Promise<void> {
  if (format === 'svg') {
    if (objects.length === 1) {
      const svg = await renderObjectSvg(objects[0]!, 'normal')
      downloadBlob(new Blob([svg], { type: 'image/svg+xml' }), exportFileName([project.name, objects[0]!.name, 'normal'], 'svg'))
      return
    }
  }
  if (objects.length === 1 && format === 'png') {
    const url = await renderObjectPng(objects[0]!, 'normal', multiplier, true)
    downloadDataUrl(url, exportFileName([project.name, objects[0]!.name, 'normal'], 'png'))
    return
  }
  await exportZip(project, objects, multiplier)
}

export async function exportZip(
  project: Project,
  objects: DesignObject[],
  multiplier = 3,
): Promise<void> {
  const zip = new JSZip()
  const root = zip.folder(slugify(project.name))!
  const normal = root.folder('buttons')!.folder('normal')!
  const pressed = root.folder('buttons')!.folder('pressed')!
  const icons = root.folder('icons')!
  const labels = root.folder('labels')!
  const preview = root.folder('preview')!

  const used = new Set<string>()
  for (const obj of objects) {
    const base = uniqueSlug(obj.name, used)
    const nName = `${base}_normal.png`
    const pName = `${base}_pressed.png`
    try {
      const n = await renderObjectPng(obj, 'normal', multiplier, true)
      const p = await renderObjectPng(obj, 'pressed', multiplier, true)
      normal.file(nName, dataUrlToBlob(n))
      pressed.file(pName, dataUrlToBlob(p))
      if (obj.type === 'label') labels.file(nName, dataUrlToBlob(n))
      if (obj.iconPosition === 'only') icons.file(nName, dataUrlToBlob(n))
    } catch {
      // Keep exporting the rest if one component fails to rasterize.
    }
  }

  preview.file('project.json', JSON.stringify(project, null, 2))
  root.file('project.json', JSON.stringify(project, null, 2))

  const blob = await zip.generateAsync({ type: 'blob' })
  downloadBlob(blob, `${slugify(project.name)}.zip`)
}

export function resolveExportObjects(
  project: Project,
  target: ExportTarget,
  selectedIds: string[],
): DesignObject[] {
  return objectsFor(project, target, selectedIds)
}
