import { DEVICE_PROFILES } from '@/data/device-profiles'
import { UiButton } from '@/components/ui/button'
import { BrandLogo } from '@/components/ui/logo'
import type { ProjectMeta } from '@/types'
import { useUiStore } from '@/store/ui-store'

export function ProjectList({
  projects,
  onOpen,
  onDuplicate,
  onDelete,
}: {
  projects: ProjectMeta[]
  onOpen: (id: string) => void
  onDuplicate: (id: string) => void
  onDelete: (id: string) => void
}) {
  const setNewProjectOpen = useUiStore((s) => s.setNewProjectOpen)
  return (
    <div className="h-full overflow-auto ot-scroll bg-paper p-8">
      <div className="mx-auto max-w-[1100px]">
        <div className="mb-6 flex items-end justify-between">
          <div className="flex items-center gap-3">
            <BrandLogo size={36} className="rounded-[9px]" />
            <div>
              <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted">Otostudio</div>
              <h1 className="mt-1 text-[26px] font-semibold tracking-[-0.03em]">Projects</h1>
            </div>
          </div>
          <UiButton variant="primary" onClick={() => setNewProjectOpen(true)}>
            New Project
          </UiButton>
        </div>
        {projects.length === 0 ? (
          <div className="rounded-[14px] border border-dashed border-line-strong bg-cream px-6 py-16 text-center text-muted">
            No projects yet. Create one to start a control panel.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <article
                key={project.id}
                className="group overflow-hidden rounded-[14px] border border-line bg-cream shadow-soft"
              >
                <button className="block w-full text-left" onClick={() => onOpen(project.id)}>
                  <div className="relative h-[148px] bg-[#1c1916]">
                    {project.thumbnail ? (
                      <img src={project.thumbnail} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-[12px] text-[#a79e94]">
                        {project.canvasWidth} × {project.canvasHeight}
                      </div>
                    )}
                  </div>
                  <div className="px-4 py-3">
                    <h2 className="truncate text-[14px] font-semibold">{project.name}</h2>
                    <p className="mt-1 text-[12px] text-muted">
                      {DEVICE_PROFILES.find((p) => p.id === project.deviceProfileId)?.name ?? 'Custom'} ·{' '}
                      {project.componentCount} components
                    </p>
                    <p className="mt-0.5 text-[11px] text-faint">
                      Modified {new Date(project.modifiedAt).toLocaleString()}
                    </p>
                  </div>
                </button>
                <div className="flex gap-1 border-t border-line px-3 py-2">
                  <UiButton size="sm" variant="ghost" onClick={() => onDuplicate(project.id)}>
                    Duplicate
                  </UiButton>
                  <UiButton size="sm" variant="danger" onClick={() => onDelete(project.id)}>
                    Delete
                  </UiButton>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
