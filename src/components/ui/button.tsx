import { cn } from '@/utils/cn'
import type { ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'quiet' | 'ghost' | 'danger' | 'accent-quiet'

export function UiButton({
  variant = 'quiet',
  size = 'md',
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: 'sm' | 'md' | 'lg' }) {
  return (
    <button
      type="button"
      className={cn(
        'inline-flex items-center justify-center gap-1.5 rounded-[10px] font-medium transition-[background,box-shadow,transform] duration-150 disabled:opacity-40 disabled:pointer-events-none',
        size === 'sm' && 'h-7 px-2.5 text-[12px]',
        size === 'md' && 'h-8 px-3 text-[12.5px]',
        size === 'lg' && 'h-10 px-4 text-[13px]',
        variant === 'primary' &&
          'bg-accent text-white shadow-[0_1px_0_rgba(255,255,255,0.22)_inset,0_6px_14px_rgba(232,93,4,0.28)] hover:bg-accent-hover active:bg-accent-press active:shadow-[0_2px_4px_rgba(28,25,22,0.25)_inset]',
        variant === 'quiet' &&
          'bg-cream text-ink border border-line shadow-[0_1px_0_rgba(255,255,255,0.8)_inset,0_1px_2px_rgba(28,25,22,0.04)] hover:bg-white active:bg-peach',
        variant === 'ghost' && 'text-ink hover:bg-peach/70',
        variant === 'accent-quiet' && 'text-accent hover:bg-peach',
        variant === 'danger' && 'text-danger hover:bg-red-50',
        className,
      )}
      {...props}
    />
  )
}
