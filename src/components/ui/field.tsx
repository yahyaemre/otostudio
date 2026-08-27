import { cn } from '@/utils/cn'
import { parseColor, rgbToHex } from '@/utils/color'
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react'

export function Field({
  label,
  children,
  className,
}: {
  label: string
  children: ReactNode
  className?: string
}) {
  return (
    <label className={cn('flex flex-col gap-1 min-w-0', className)}>
      <span className="text-[10.5px] font-medium uppercase tracking-[0.08em] text-muted">{label}</span>
      {children}
    </label>
  )
}

export function TextInput({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        'h-8 w-full rounded-[8px] border border-line bg-cream px-2 text-[12.5px] text-ink outline-none focus:border-accent',
        className,
      )}
      {...props}
    />
  )
}

export function SelectInput({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        'h-8 w-full rounded-[8px] border border-line bg-cream px-2 text-[12.5px] text-ink outline-none focus:border-accent',
        className,
      )}
      {...props}
    >
      {children}
    </select>
  )
}

export function ColorField({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (value: string) => void
}) {
  const rgb = parseColor(value)
  const hex = rgb ? rgbToHex(rgb.r, rgb.g, rgb.b) : '#000000'
  return (
    <Field label={label}>
      <div className="flex items-center gap-1.5">
        <input
          type="color"
          value={hex}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          className="h-8 w-8 overflow-hidden rounded-[8px] border border-line"
          aria-label={label}
        />
        <TextInput value={value} onChange={(e) => onChange(e.target.value)} />
      </div>
    </Field>
  )
}
