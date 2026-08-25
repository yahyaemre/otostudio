import { cn } from '@/utils/cn'

export function BrandLogo({
  size = 32,
  className,
}: {
  size?: number
  className?: string
}) {
  return (
    <img
      src="/logo.png"
      alt="Otostudio"
      width={size}
      height={size}
      className={cn('shrink-0 rounded-[8px] object-cover', className)}
      draggable={false}
    />
  )
}
