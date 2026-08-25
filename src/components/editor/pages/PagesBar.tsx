import { UiButton } from '@/components/ui/button'
import { activePage, useProjectStore } from '@/store/project-store'
import { useEditorStore } from '@/store/editor-store'
import { cn } from '@/utils/cn'

export function PagesBar() {
  const project = useProjectStore((s) => s.project)
  const addPage = useProjectStore((s) => s.addPage)
  const setActivePage = useProjectStore((s) => s.setActivePage)
  const duplicatePage = useProjectStore((s) => s.duplicatePage)
  const deletePage = useProjectStore((s) => s.deletePage)
  const renamePage = useProjectStore((s) => s.renamePage)
  const setSelectedIds = useEditorStore((s) => s.setSelectedIds)
  if (!project) return null
  const active = activePage(project)
  return (
    <div className="flex h-9 items-center gap-1 border-t border-line bg-[#efe9e0] px-2">
      {project.pages.map((page) => (
        <button
          key={page.id}
          className={cn(
            'h-7 rounded-[8px] px-2.5 text-[12px]',
            page.id === active?.id ? 'bg-cream text-ink shadow-soft' : 'text-muted hover:text-ink',
          )}
          onClick={() => {
            setActivePage(page.id)
            setSelectedIds([])
          }}
          onDoubleClick={() => {
            const name = window.prompt('Page name', page.name)
            if (name) renamePage(page.id, name)
          }}
          onContextMenu={(e) => {
            e.preventDefault()
            duplicatePage(page.id)
          }}
        >
          {page.name}
        </button>
      ))}
      <UiButton size="sm" variant="ghost" onClick={() => addPage()}>
        + Page
      </UiButton>
      {active && project.pages.length > 1 ? (
        <UiButton size="sm" variant="ghost" onClick={() => deletePage(active.id)}>
          Delete page
        </UiButton>
      ) : null}
    </div>
  )
}
