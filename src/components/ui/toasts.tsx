import { useUiStore } from '@/store/ui-store'

export function Toasts() {
  const toasts = useUiStore((s) => s.toasts)
  if (!toasts.length) return null
  return (
    <div className="pointer-events-none fixed bottom-6 left-1/2 z-[60] flex -translate-x-1/2 flex-col gap-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="rounded-[10px] border border-line bg-ink px-3 py-2 text-[12.5px] text-cream shadow-soft"
        >
          {toast.message}
        </div>
      ))}
    </div>
  )
}
