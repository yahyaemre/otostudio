import { UiButton } from '@/components/ui/button'
import { BrandLogo } from '@/components/ui/logo'
import { useUiStore } from '@/store/ui-store'

export function WelcomeScreen({
  onOpenProjects,
  onImport,
}: {
  onOpenProjects: () => void
  onImport: () => void
}) {
  const setNewProjectOpen = useUiStore((s) => s.setNewProjectOpen)
  return (
    <div className="flex h-full items-center justify-center bg-paper">
      <div className="w-[420px] rounded-[16px] border border-line bg-cream p-8 shadow-panel">
        <div className="mb-6 flex items-center gap-3">
          <BrandLogo size={40} className="rounded-[10px]" />
          <div>
            <div className="text-[20px] font-semibold tracking-[-0.03em]">OTOSTUDIO</div>
            <div className="text-[13px] text-muted">Create control interfaces faster.</div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <UiButton variant="primary" size="lg" onClick={() => setNewProjectOpen(true)}>
            New Project
          </UiButton>
          <UiButton size="lg" onClick={onOpenProjects}>
            Open Project
          </UiButton>
          <UiButton size="lg" variant="ghost" onClick={onImport}>
            Import
          </UiButton>
        </div>
      </div>
    </div>
  )
}
