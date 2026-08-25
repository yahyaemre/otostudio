import { useMemo, useState } from 'react'
import { TextInput } from '@/components/ui/field'
import { createObject } from '@/lib/components/factory'
import { useEditorStore } from '@/store/editor-store'
import { useProjectStore } from '@/store/project-store'
import { useUiStore } from '@/store/ui-store'

type Command = { id: string; label: string; run: () => void }

export function CommandPalette() {
  const open = useUiStore((s) => s.commandOpen)
  const setOpen = useUiStore((s) => s.setCommandOpen)
  const [query, setQuery] = useState('')
  const project = useProjectStore((s) => s.project)
  const commands = useMemo<Command[]>(() => {
    const ui = useUiStore.getState()
    const editor = useEditorStore.getState()
    const store = useProjectStore.getState()
    const list: Command[] = [
      { id: 'new', label: 'Create Project', run: () => ui.setNewProjectOpen(true) },
      { id: 'add', label: 'Add Button', run: () => project && store.addObject(createObject('button', project.tokens)) },
      { id: 'icon-btn', label: 'Add Icon Button', run: () => project && store.addObject(createObject('icon-button', project.tokens)) },
      { id: 'label', label: 'Add Label', run: () => project && store.addObject(createObject('label', project.tokens)) },
      { id: 'ipad', label: 'iPad Preview', run: () => editor.enterDeviceFrame('ipad-landscape') },
      { id: 'ipad-port', label: 'iPad Portrait Preview', run: () => editor.enterDeviceFrame('ipad-portrait') },
      { id: 'icon', label: 'Search Icon', run: () => ui.setLibraryTab('icons') },
      { id: 'font', label: 'Search Font', run: () => ui.setLibraryTab('fonts') },
      { id: 'images', label: 'Images & Assets', run: () => ui.setLibraryTab('assets') },
      { id: 'comp', label: 'Search Component', run: () => ui.setLibraryTab('components') },
      { id: 'png', label: 'Export PNG', run: () => ui.setExportOpen(true) },
      { id: 'svg', label: 'Export SVG', run: () => ui.setExportOpen(true) },
      { id: 'dup', label: 'Duplicate', run: () => store.duplicateSelected(editor.selectedIds) },
      { id: 'group', label: 'Group', run: () => store.groupSelected(editor.selectedIds) },
      { id: 'ungroup', label: 'Ungroup', run: () => store.ungroupSelected(editor.selectedIds) },
      { id: 'preview', label: 'Preview', run: () => editor.setPreview(!editor.preview) },
      { id: 'exit-ipad', label: 'Exit iPad Preview', run: () => editor.setDeviceFrame('none') },
      { id: 'save', label: 'Save', run: () => ui.toast('Saved locally') },
    ]
    const q = query.toLowerCase()
    return list.filter((item) => item.label.toLowerCase().includes(q))
  }, [project, query])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 bg-[#1c1916]/25" onMouseDown={() => setOpen(false)}>
      <div
        className="mx-auto mt-[18vh] w-[520px] overflow-hidden rounded-[14px] border border-line bg-cream shadow-[0_24px_60px_rgba(28,25,22,0.2)]"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="border-b border-line p-2">
          <TextInput
            autoFocus
            placeholder="Search commands…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setOpen(false)
              if (e.key === 'Enter' && commands[0]) {
                commands[0].run()
                setOpen(false)
              }
            }}
          />
        </div>
        <div className="max-h-[320px] overflow-auto ot-scroll p-1">
          {commands.map((cmd) => (
            <button
              key={cmd.id}
              className="flex w-full rounded-[8px] px-3 py-2 text-left text-[13px] hover:bg-peach"
              onClick={() => {
                cmd.run()
                setOpen(false)
              }}
            >
              {cmd.label}
            </button>
          ))}
          {!commands.length ? <div className="px-3 py-4 text-[12px] text-muted">No matches</div> : null}
        </div>
      </div>
    </div>
  )
}
