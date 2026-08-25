import type { ReactNode } from 'react'
import { UiButton } from '@/components/ui/button'

export function Modal({
  title,
  children,
  onClose,
  footer,
  wide,
}: {
  title: string
  children: ReactNode
  onClose: () => void
  footer?: ReactNode
  wide?: boolean
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c1916]/35 p-6" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className={`w-full rounded-[14px] border border-line bg-cream shadow-[0_24px_60px_rgba(28,25,22,0.18)] ${wide ? 'max-w-[720px]' : 'max-w-[480px]'}`}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <h2 id="modal-title" className="text-[15px] font-semibold">
            {title}
          </h2>
          <UiButton variant="ghost" size="sm" onClick={onClose} aria-label="Close">
            Close
          </UiButton>
        </div>
        <div className="px-5 py-4">{children}</div>
        {footer ? <div className="flex justify-end gap-2 border-t border-line px-5 py-3">{footer}</div> : null}
      </div>
    </div>
  )
}
