import type { Asset } from '@/types'
import { uid } from '@/utils/id'

export function fileToAsset(file: File): Promise<Asset> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const src = String(reader.result)
      const svg = file.type.includes('svg') || file.name.toLowerCase().endsWith('.svg')
      resolve({
        id: uid('asset'),
        name: file.name.replace(/\.[^.]+$/, '') || file.name,
        kind: svg ? 'svg' : 'image',
        mime: file.type || 'image/png',
        src,
        attribution: 'Imported locally',
      })
    }
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

export function blobToAsset(blob: Blob, name = 'Pasted image'): Promise<Asset> {
  const file = new File([blob], name, { type: blob.type || 'image/png' })
  return fileToAsset(file)
}

export function assetsFromClipboard(event: ClipboardEvent): Promise<Asset[]> {
  const files = [...(event.clipboardData?.files ?? [])].filter((file) => file.type.startsWith('image/'))
  const items = [...(event.clipboardData?.items ?? [])]
    .filter((item) => item.type.startsWith('image/'))
    .map((item) => item.getAsFile())
    .filter((file): file is File => Boolean(file))

  const unique = new Map<string, File>()
  for (const file of [...files, ...items]) {
    unique.set(`${file.name}-${file.size}-${file.lastModified}`, file)
  }
  return Promise.all([...unique.values()].map((file) => fileToAsset(file)))
}

export function isImageFile(file: File): boolean {
  return file.type.startsWith('image/') || /\.(png|jpe?g|gif|webp|svg)$/i.test(file.name)
}
