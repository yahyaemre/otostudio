import { useState } from 'react'
import { createObject } from '@/lib/components/factory'
import { fileToAsset, isImageFile } from '@/lib/images/local'
import { useEditorStore } from '@/store/editor-store'
import { useProjectStore } from '@/store/project-store'
import { useUiStore } from '@/store/ui-store'
import type { Asset } from '@/types'
import { cn } from '@/utils/cn'

export function MediaLibrary() {
  const project = useProjectStore((s) => s.project)
  const addAsset = useProjectStore((s) => s.addAsset)
  const removeAsset = useProjectStore((s) => s.removeAsset)
  const addObject = useProjectStore((s) => s.addObject)
  const toast = useUiStore((s) => s.toast)
  const [over, setOver] = useState(false)

  async function ingest(files: File[]) {
    if (!project) return
    const images = files.filter(isImageFile)
    if (!images.length) {
      toast('Drop a PNG, JPG, SVG, or WEBP')
      return
    }
    for (const file of images) {
      const asset = await fileToAsset(file)
      addAsset(asset)
    }
    toast(images.length === 1 ? 'Image added to Assets' : `${images.length} images added`)
  }

  function place(asset: Asset) {
    if (!project) return
    const obj = createObject('image', project.tokens, {
        src: asset.src,
        name: asset.name,
        label: asset.name,
        x: project.canvasWidth / 2 - 100,
        y: project.canvasHeight / 2 - 60,
      })
    addObject(obj)
    useEditorStore.getState().setSelectedIds([obj.id])
  }

  if (!project) return <p className="text-[12px] text-muted">Open a project to manage images.</p>

  return (
    <div className="flex flex-col gap-2">
      <div
        className={cn(
          'rounded-[12px] border border-dashed px-3 py-4 text-center',
          over ? 'border-accent bg-peach' : 'border-line-strong bg-paper',
        )}
        onDragOver={(e) => {
          e.preventDefault()
          setOver(true)
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          setOver(false)
          void ingest([...e.dataTransfer.files])
        }}
      >
        <p className="text-[12.5px] font-medium">Drop images here</p>
        <p className="mt-1 text-[11px] text-muted">or paste (⌘V) a copied screenshot</p>
        <label className="mt-2 inline-flex h-7 cursor-pointer items-center rounded-[10px] border border-line bg-cream px-2.5 text-[12px] font-medium hover:bg-white">
          Upload
          <input
            type="file"
            accept="image/png,image/jpeg,image/svg+xml,image/webp,image/gif"
            multiple
            className="hidden"
            onChange={(e) => {
              void ingest([...(e.target.files ?? [])])
              e.target.value = ''
            }}
          />
        </label>
      </div>
      {!project.assets.length ? (
        <p className="text-[12px] text-muted">Uploaded and pasted images stay in this project and can be reused on the canvas.</p>
      ) : (
        <div className="grid grid-cols-2 gap-1.5">
          {project.assets.map((asset) => (
            <div key={asset.id} className="overflow-hidden rounded-[10px] border border-line bg-cream">
              <button className="block w-full" onClick={() => place(asset)} title="Add to canvas">
                <img src={asset.src} alt={asset.name} className="h-[72px] w-full object-cover" />
              </button>
              <div className="flex items-center gap-1 px-1.5 py-1">
                <span className="min-w-0 flex-1 truncate text-[11px]">{asset.name}</span>
                <button
                  className="text-[11px] text-danger"
                  onClick={() => removeAsset(asset.id)}
                  aria-label="Remove asset"
                >
                  ×
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
