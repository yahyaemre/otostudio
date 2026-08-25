import {
  ChevronDown,
  Eye,
  FolderOpen,
  Redo2,
  Save,
  SquarePlus,
  Tablet,
  Undo2,
} from 'lucide-react'
import { useState } from 'react'
import { UiButton } from '@/components/ui/button'
import { BrandLogo } from '@/components/ui/logo'
import { useEditorStore } from '@/store/editor-store'
import { useProjectStore } from '@/store/project-store'
import { useUiStore } from '@/store/ui-store'

export function Toolbar({
  onSave,
  onExport,
  onHome,
}: {
  onSave: () => void
  onExport: () => void
  onHome: () => void
}) {
  const project = useProjectStore((s) => s.project)
  const saveStatus = useProjectStore((s) => s.saveStatus)
  const undo = useProjectStore((s) => s.undo)
  const redo = useProjectStore((s) => s.redo)
  const past = useProjectStore((s) => s.past)
  const future = useProjectStore((s) => s.future)
  const preview = useEditorStore((s) => s.preview)
  const setPreview = useEditorStore((s) => s.setPreview)
  const deviceFrame = useEditorStore((s) => s.deviceFrame)
  const enterDeviceFrame = useEditorStore((s) => s.enterDeviceFrame)
  const setDeviceFrame = useEditorStore((s) => s.setDeviceFrame)
  const setAddComponentOpen = useUiStore((s) => s.setAddComponentOpen)
  const setCommandOpen = useUiStore((s) => s.setCommandOpen)
  const [menu, setMenu] = useState(false)

  return (
    <header className="flex h-12 items-center gap-2 border-b border-line bg-cream px-3">
      <button
        className="mr-1 flex items-center gap-2 rounded-[10px] px-2 py-1 hover:bg-peach/70"
        onClick={onHome}
        aria-label="Back to projects"
      >
        <BrandLogo size={24} className="rounded-[7px]" />
        <span className="text-[13px] font-semibold tracking-[-0.02em]">Otostudio</span>
      </button>
      <div className="h-5 w-px bg-line" />
      <div className="relative">
        <UiButton size="sm" variant="ghost" onClick={() => setMenu((v) => !v)}>
          File <ChevronDown size={14} />
        </UiButton>
        {menu ? (
          <div className="absolute left-0 top-9 z-30 w-44 rounded-[10px] border border-line bg-cream p-1 shadow-soft">
            <MenuItem
              onClick={() => {
                setMenu(false)
                useUiStore.getState().setNewProjectOpen(true)
              }}
            >
              New Project
            </MenuItem>
            <MenuItem
              onClick={() => {
                setMenu(false)
                onHome()
              }}
            >
              Open…
            </MenuItem>
            <MenuItem
              onClick={() => {
                setMenu(false)
                onSave()
              }}
            >
              Save
            </MenuItem>
            <MenuItem
              onClick={() => {
                setMenu(false)
                onExport()
              }}
            >
              Export…
            </MenuItem>
          </div>
        ) : null}
      </div>
      <UiButton size="sm" variant="ghost" onClick={() => setAddComponentOpen(true)}>
        <SquarePlus size={14} /> Add
      </UiButton>
      <UiButton size="sm" variant="ghost" onClick={undo} disabled={!past.length} aria-label="Undo">
        <Undo2 size={14} />
      </UiButton>
      <UiButton size="sm" variant="ghost" onClick={redo} disabled={!future.length} aria-label="Redo">
        <Redo2 size={14} />
      </UiButton>
      <div className="mx-2 min-w-0 flex-1">
        <div className="truncate text-[13px] font-medium">{project?.name ?? 'Untitled'}</div>
      </div>
      <div className="text-[11px] text-muted">
        {saveStatus === 'saving' ? 'Saving…' : saveStatus === 'saved' ? 'Saved' : saveStatus === 'error' ? 'Save failed' : 'Unsaved'}
      </div>
      <UiButton size="sm" variant="ghost" onClick={() => setCommandOpen(true)}>
        ⌘K
      </UiButton>
      <UiButton size="sm" variant={preview ? 'primary' : 'quiet'} onClick={() => setPreview(!preview)}>
        <Eye size={14} /> Preview
      </UiButton>
      <UiButton
        size="sm"
        variant={deviceFrame !== 'none' ? 'primary' : 'quiet'}
        onClick={() => {
          if (deviceFrame !== 'none') setDeviceFrame('none')
          else enterDeviceFrame('ipad-landscape')
        }}
      >
        <Tablet size={14} /> iPad
      </UiButton>
      <UiButton size="sm" onClick={onSave}>
        <Save size={14} /> Save
      </UiButton>
      <UiButton size="sm" variant="primary" onClick={onExport}>
        <FolderOpen size={14} /> Export
      </UiButton>
    </header>
  )
}

function MenuItem({ children, onClick }: { children: string; onClick: () => void }) {
  return (
    <button
      className="flex w-full rounded-[8px] px-2.5 py-1.5 text-left text-[12.5px] hover:bg-peach"
      onClick={onClick}
    >
      {children}
    </button>
  )
}
