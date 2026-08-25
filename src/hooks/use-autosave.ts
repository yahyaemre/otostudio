import { useEffect, useRef } from 'react'
import { putProject } from '@/lib/storage/db'
import { useProjectStore } from '@/store/project-store'

export function useAutosave() {
  const project = useProjectStore((s) => s.project)
  const saveStatus = useProjectStore((s) => s.saveStatus)
  const timer = useRef<number | null>(null)

  useEffect(() => {
    if (!project || saveStatus === 'saved') return
    if (timer.current) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(async () => {
      useProjectStore.getState().markSaving()
      try {
        await putProject(useProjectStore.getState().project!)
        useProjectStore.getState().markSaved()
      } catch {
        useProjectStore.setState({ saveStatus: 'error' })
      }
    }, 500)
    return () => {
      if (timer.current) window.clearTimeout(timer.current)
    }
  }, [project, saveStatus])
}
