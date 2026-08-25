import { createObject } from '@/lib/components/factory'
import { useEditorStore } from '@/store/editor-store'
import { useLibraryStore } from '@/store/library-store'
import { selectedObjects, useProjectStore } from '@/store/project-store'
import { useUiStore } from '@/store/ui-store'
import { uid } from '@/utils/id'

export function ContextMenu() {
  const menu = useUiStore((s) => s.contextMenu)
  const setMenu = useUiStore((s) => s.setContextMenu)
  const ids = useEditorStore((s) => s.selectedIds)
  const addTemplate = useLibraryStore((s) => s.addTemplate)
  const project = useProjectStore((s) => s.project)
  if (!menu || !project) return null
  const objects = selectedObjects(project, ids)
  const store = useProjectStore.getState()

  const item = (label: string, fn: () => void, disabled = false) => (
    <button
      disabled={disabled}
      className="flex w-full rounded-[8px] px-2.5 py-1.5 text-left text-[12.5px] hover:bg-peach disabled:opacity-40"
      onClick={() => {
        fn()
        setMenu(null)
      }}
    >
      {label}
    </button>
  )

  return (
    <div
      className="fixed z-50 w-48 rounded-[10px] border border-line bg-cream p-1 shadow-soft"
      style={{ left: menu.x, top: menu.y }}
      onMouseDown={(e) => e.stopPropagation()}
    >
      {item('Duplicate', () => {
        const next = store.duplicateSelected(ids)
        useEditorStore.getState().setSelectedIds(next)
      }, !ids.length)}
      {item('Delete', () => store.removeSelected(ids), !ids.length)}
      {item('Group', () => store.groupSelected(ids), ids.length < 2)}
      {item('Ungroup', () => store.ungroupSelected(ids), !ids.length)}
      {item('Bring forward', () => store.bring(ids, 'forward'), !ids.length)}
      {item('Send backward', () => store.bring(ids, 'backward'), !ids.length)}
      {item('Lock', () => store.patchObjects(ids, { locked: true }), !ids.length)}
      {item('Hide', () => store.patchObjects(ids, { hidden: true }), !ids.length)}
      {item(
        'Save as template',
        () => {
          const obj = objects[0]
          if (!obj) return
          void addTemplate({
            id: uid('tpl'),
            name: obj.name,
            createdAt: new Date().toISOString(),
            object: { ...obj, id: uid(obj.type) },
          })
          useUiStore.getState().toast('Saved to My Templates')
        },
        objects.length !== 1,
      )}
      {item('Add button', () => store.addObject(createObject('button', project.tokens)))}
    </div>
  )
}
