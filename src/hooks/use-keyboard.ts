import { useEffect } from 'react'
import { assetsFromClipboard } from '@/lib/images/local'
import { useEditorStore } from '@/store/editor-store'
import { useProjectStore } from '@/store/project-store'
import { useUiStore } from '@/store/ui-store'

function typingTarget(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false
  const tag = el.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable
}

export function useKeyboard() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (typingTarget(e.target)) {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
          e.preventDefault()
          useUiStore.getState().setCommandOpen(true)
        }
        return
      }
      const meta = e.metaKey || e.ctrlKey
      const store = useProjectStore.getState()
      const editor = useEditorStore.getState()
      const ids = editor.selectedIds

      if (meta && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        useUiStore.getState().setCommandOpen(true)
        return
      }
      if (meta && e.key.toLowerCase() === 'z') {
        e.preventDefault()
        if (e.shiftKey) store.redo()
        else store.undo()
        return
      }
      if (meta && e.key.toLowerCase() === 'd') {
        e.preventDefault()
        const next = store.duplicateSelected(ids)
        editor.setSelectedIds(next)
        return
      }
      if (meta && e.key.toLowerCase() === 'a') {
        e.preventDefault()
        const page = store.project?.pages.find((p) => p.id === store.project?.activePageId)
        editor.setSelectedIds(page?.objects.map((o) => o.id) ?? [])
        return
      }
      if (meta && e.key.toLowerCase() === 's') {
        e.preventDefault()
        useUiStore.getState().toast('Project saved locally')
        return
      }
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (!ids.length) return
        e.preventDefault()
        store.removeSelected(ids)
        editor.setSelectedIds([])
        return
      }
      if (e.key === 'Escape') {
        editor.setPreview(false)
        editor.setSelectedIds([])
        useUiStore.getState().setContextMenu(null)
        useUiStore.getState().setCommandOpen(false)
        return
      }
      const step = e.shiftKey ? 10 : 1
      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        store.nugde(ids, -step, 0)
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        store.nugde(ids, step, 0)
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault()
        store.nugde(ids, 0, -step)
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        store.nugde(ids, 0, step)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
}

export function useCopyPaste() {
  useEffect(() => {
    const onCopy = (e: ClipboardEvent) => {
      if (typingTarget(e.target)) return
      const ids = useEditorStore.getState().selectedIds
      const project = useProjectStore.getState().project
      const page = project?.pages.find((p) => p.id === project.activePageId)
      const objects = page?.objects.filter((o) => ids.includes(o.id))
      if (!objects?.length) return
      e.clipboardData?.setData('application/otostudio', JSON.stringify(objects))
      e.preventDefault()
    }
    const onPaste = (e: ClipboardEvent) => {
      if (typingTarget(e.target)) return
      const raw = e.clipboardData?.getData('application/otostudio')
      if (raw) {
        try {
          const objects = JSON.parse(raw) as import('@/types').DesignObject[]
          const copies = objects.map((obj) => ({
            ...obj,
            id: crypto.randomUUID(),
            x: obj.x + 16,
            y: obj.y + 16,
          }))
          useProjectStore.getState().addObjects(copies)
          useEditorStore.getState().setSelectedIds(copies.map((o) => o.id))
          e.preventDefault()
        } catch {
          // ignore
        }
        return
      }
      const hasImage = [...(e.clipboardData?.items ?? [])].some((item) => item.type.startsWith('image/'))
      if (hasImage) {
        e.preventDefault()
        void assetsFromClipboard(e).then((assets) => {
          if (!assets.length || !useProjectStore.getState().project) return
          for (const asset of assets) useProjectStore.getState().addAsset(asset)
          useUiStore.getState().setLibraryTab('assets')
          useUiStore.getState().toast(assets.length === 1 ? 'Pasted into Assets' : `${assets.length} images pasted`)
        })
      }
    }
    window.addEventListener('copy', onCopy)
    window.addEventListener('paste', onPaste)
    return () => {
      window.removeEventListener('copy', onCopy)
      window.removeEventListener('paste', onPaste)
    }
  }, [])
}
