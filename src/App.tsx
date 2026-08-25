import { useEffect, useState } from 'react'
import { AddComponentModal } from '@/components/editor/AddComponentModal'
import { CommandPalette } from '@/components/editor/command/CommandPalette'
import { ContextMenu } from '@/components/editor/canvas/ContextMenu'
import { EditorLayout } from '@/components/editor/EditorLayout'
import { ExportModal } from '@/components/editor/export/ExportModal'
import { NewProjectModal } from '@/components/projects/NewProjectModal'
import { ProjectList } from '@/components/projects/ProjectList'
import { WelcomeScreen } from '@/components/projects/WelcomeScreen'
import { Toasts } from '@/components/ui/toasts'
import { createConferenceDemo } from '@/data/sample-project'
import { useAutosave } from '@/hooks/use-autosave'
import { useCopyPaste, useKeyboard } from '@/hooks/use-keyboard'
import { createProject } from '@/lib/projects/create'
import { deleteProject, getProject, listProjects, putProject } from '@/lib/storage/db'
import { pickAndImportProject } from '@/lib/storage/filesystem'
import { cloneObject } from '@/lib/components/factory'
import { useLibraryStore } from '@/store/library-store'
import { useEditorStore } from '@/store/editor-store'
import { useProjectStore } from '@/store/project-store'
import { useUiStore } from '@/store/ui-store'
import type { ProjectMeta } from '@/types'
import { uid } from '@/utils/id'

export default function App() {
  const view = useUiStore((s) => s.view)
  const setView = useUiStore((s) => s.setView)
  const newProjectOpen = useUiStore((s) => s.newProjectOpen)
  const setNewProjectOpen = useUiStore((s) => s.setNewProjectOpen)
  const toast = useUiStore((s) => s.toast)
  const project = useProjectStore((s) => s.project)
  const setProject = useProjectStore((s) => s.setProject)
  const [projects, setProjects] = useState<ProjectMeta[]>([])

  useKeyboard()
  useCopyPaste()
  useAutosave()

  async function refresh() {
    setProjects(await listProjects())
  }

  async function importFromFile() {
    const imported = await pickAndImportProject()
    if (!imported) return
    imported.id = uid('proj')
    imported.modifiedAt = new Date().toISOString()
    await putProject(imported)
    setProject(imported)
    setView('editor')
    toast('Project imported')
  }

  useEffect(() => {
    void (async () => {
      await useLibraryStore.getState().load()
      let list = await listProjects()
      if (!list.length) {
        const demo = createConferenceDemo()
        await putProject(demo)
        list = await listProjects()
      }
      setProjects(list)
    })()
  }, [])

  useEffect(() => {
    const close = () => useUiStore.getState().setContextMenu(null)
    window.addEventListener('mousedown', close)
    return () => window.removeEventListener('mousedown', close)
  }, [])

  async function openProject(id: string) {
    const next = await getProject(id)
    if (!next) return
    setProject(next)
    useEditorStore.getState().setSelectedIds([])
    setView('editor')
    window.setTimeout(() => toast('Opened ' + next.name), 0)
  }

  async function handleCreate(input: Parameters<typeof createProject>[0]) {
    const next = createProject(input)
    await putProject(next)
    setProject(next)
    setNewProjectOpen(false)
    setView('editor')
    window.setTimeout(() => toast('Project created'), 0)
  }

  return (
    <div className="h-full" onDragOver={(e) => e.preventDefault()}>
      {view === 'welcome' && (
        <WelcomeScreen onOpenProjects={() => setView('projects')} onImport={() => void importFromFile()} />
      )}
      {view === 'projects' && (
        <ProjectList
          projects={projects}
          onOpen={(id) => void openProject(id)}
          onDuplicate={async (id) => {
            const src = await getProject(id)
            if (!src) return
            const copy = {
              ...src,
              id: uid('proj'),
              name: `${src.name} copy`,
              createdAt: new Date().toISOString(),
              modifiedAt: new Date().toISOString(),
              pages: src.pages.map((page) => ({
                ...page,
                id: uid('page'),
                objects: page.objects.map((obj) => cloneObject(obj, 0)),
              })),
            }
            copy.activePageId = copy.pages[0]?.id ?? copy.activePageId
            await putProject(copy)
            await refresh()
          }}
          onDelete={async (id) => {
            await deleteProject(id)
            await refresh()
          }}
        />
      )}
      {view === 'editor' && project && (
        <EditorLayout
          onHome={() => {
            void refresh()
            setView('projects')
          }}
          onSave={async () => {
            const current = useProjectStore.getState().project
            if (!current) return
            await putProject(current)
            useProjectStore.getState().markSaved()
            toast('Saved')
          }}
          onExport={() => useUiStore.getState().setExportOpen(true)}
        />
      )}
      {view === 'editor' && !project && (
        <div className="flex h-full flex-col items-center justify-center gap-3 bg-paper">
          <p className="text-[14px] text-muted">This project could not be opened.</p>
          <button className="text-[13px] text-accent underline" onClick={() => setView('projects')}>
            Back to projects
          </button>
        </div>
      )}
      {newProjectOpen && (
        <NewProjectModal
          onClose={() => setNewProjectOpen(false)}
          onCreate={(input) => void handleCreate(input)}
        />
      )}
      <AddComponentModal />
      <ExportModal />
      <CommandPalette />
      <ContextMenu />
      <Toasts />
    </div>
  )
}
