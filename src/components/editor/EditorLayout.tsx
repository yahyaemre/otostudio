import { useEffect, useState } from 'react'
import { LibrarySidebar } from '@/components/editor/sidebar/LibrarySidebar'
import { EditorCanvas } from '@/components/editor/canvas/EditorCanvas'
import { IpadInspector } from '@/components/editor/preview/IpadInspector'
import { IpadStage } from '@/components/editor/preview/IpadStage'
import { PropertiesPanel } from '@/components/editor/properties/PropertiesPanel'
import { StatusBar } from '@/components/editor/status/StatusBar'
import { PagesBar } from '@/components/editor/pages/PagesBar'
import { Toolbar } from '@/components/editor/toolbar/Toolbar'
import { ErrorBoundary } from '@/components/ui/error-boundary'
import { useEditorStore } from '@/store/editor-store'
import { useProjectStore } from '@/store/project-store'
import { UiButton } from '@/components/ui/button'

function DeferredCanvas() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true))
    return () => cancelAnimationFrame(id)
  }, [])
  if (!ready) return <div className="relative min-w-0 flex-1 bg-[#cfc6ba]" />
  return <EditorCanvas />
}

export function EditorLayout({
  onSave,
  onExport,
  onHome,
}: {
  onSave: () => void
  onExport: () => void
  onHome: () => void
}) {
  const preview = useEditorStore((s) => s.preview)
  const setPreview = useEditorStore((s) => s.setPreview)
  const deviceFrame = useEditorStore((s) => s.deviceFrame)
  const setDeviceFrame = useEditorStore((s) => s.setDeviceFrame)
  const projectId = useProjectStore((s) => s.project?.id ?? 'none')

  if (preview) {
    return (
      <div className="flex h-full flex-col bg-ink">
        <div className="flex h-10 items-center justify-between px-3 text-cream">
          <span className="text-[12px] text-[#c8bfb4]">Preview — click a control to see pressed state</span>
          <UiButton size="sm" onClick={() => setPreview(false)}>
            Exit preview
          </UiButton>
        </div>
        <ErrorBoundary key={projectId}>
          <DeferredCanvas />
        </ErrorBoundary>
      </div>
    )
  }

  if (deviceFrame !== 'none') {
    return (
      <div className="flex h-full flex-col">
        <Toolbar onSave={onSave} onExport={onExport} onHome={onHome} />
        <div className="flex min-h-0 flex-1">
          <LibrarySidebar />
            <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
              <div className="flex h-9 shrink-0 items-center justify-between border-b border-[#2f2b27] bg-[#1c1916] px-3 text-[12px] text-[#c8bfb4]">
                <span>iPad preview — the device is fixed. Drag controls in real pixels; zoom is off.</span>
                <UiButton size="sm" onClick={() => setDeviceFrame('none')}>
                  Exit iPad
                </UiButton>
              </div>
              <ErrorBoundary key={`${projectId}-${deviceFrame}`}>
                <IpadStage frame={deviceFrame} />
              </ErrorBoundary>
            <PagesBar />
          </div>
          <IpadInspector frame={deviceFrame} />
        </div>
        <StatusBar />
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col">
      <Toolbar onSave={onSave} onExport={onExport} onHome={onHome} />
      <div className="flex min-h-0 flex-1">
        <LibrarySidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <ErrorBoundary key={projectId}>
            <DeferredCanvas />
          </ErrorBoundary>
          <PagesBar />
        </div>
        <PropertiesPanel />
      </div>
      <StatusBar />
    </div>
  )
}
