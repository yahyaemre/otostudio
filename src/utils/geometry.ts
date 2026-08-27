import type { DesignObject } from '@/types'

export function boundsOf(objects: DesignObject[]): {
  x: number
  y: number
  width: number
  height: number
} | null {
  if (!objects.length) return null
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  for (const obj of objects) {
    minX = Math.min(minX, obj.x)
    minY = Math.min(minY, obj.y)
    maxX = Math.max(maxX, obj.x + obj.width)
    maxY = Math.max(maxY, obj.y + obj.height)
  }
  return { x: minX, y: minY, width: maxX - minX, height: maxY - minY }
}

export function alignObjects(
  objects: DesignObject[],
  edge: 'left' | 'right' | 'top' | 'bottom' | 'centerX' | 'centerY',
): DesignObject[] {
  if (objects.length < 2) return objects
  const box = boundsOf(objects)
  if (!box) return objects
  return objects.map((obj) => {
    if (edge === 'left') return { ...obj, x: box.x }
    if (edge === 'right') return { ...obj, x: box.x + box.width - obj.width }
    if (edge === 'top') return { ...obj, y: box.y }
    if (edge === 'bottom') return { ...obj, y: box.y + box.height - obj.height }
    if (edge === 'centerX') return { ...obj, x: box.x + (box.width - obj.width) / 2 }
    return { ...obj, y: box.y + (box.height - obj.height) / 2 }
  })
}

export function distributeObjects(
  objects: DesignObject[],
  axis: 'horizontal' | 'vertical',
): DesignObject[] {
  if (objects.length < 3) return objects
  const sorted = [...objects].sort((a, b) => (axis === 'horizontal' ? a.x - b.x : a.y - b.y))
  const first = sorted[0]!
  const last = sorted[sorted.length - 1]!
  const start = axis === 'horizontal' ? first.x : first.y
  const end =
    axis === 'horizontal' ? last.x + last.width : last.y + last.height
  const totalSize = sorted.reduce((sum, obj) => sum + (axis === 'horizontal' ? obj.width : obj.height), 0)
  const gap = (end - start - totalSize) / (sorted.length - 1)
  let cursor = start
  const next = new Map<string, DesignObject>()
  for (const obj of sorted) {
    next.set(
      obj.id,
      axis === 'horizontal' ? { ...obj, x: cursor } : { ...obj, y: cursor },
    )
    cursor += (axis === 'horizontal' ? obj.width : obj.height) + gap
  }
  return objects.map((obj) => next.get(obj.id) ?? obj)
}

export function layoutGrid(
  objects: DesignObject[],
  columns: number,
  gap: number,
): DesignObject[] {
  if (!objects.length) return objects
  const origin = boundsOf(objects)
  const startX = origin?.x ?? 0
  const startY = origin?.y ?? 0
  const cols = Math.max(1, columns)
  return objects.map((obj, index) => {
    const col = index % cols
    const row = Math.floor(index / cols)
    return {
      ...obj,
      x: startX + col * (obj.width + gap),
      y: startY + row * (obj.height + gap),
    }
  })
}

export function layoutStack(
  objects: DesignObject[],
  direction: 'horizontal' | 'vertical',
  gap: number,
): DesignObject[] {
  if (!objects.length) return objects
  const origin = boundsOf(objects)
  let x = origin?.x ?? 0
  let y = origin?.y ?? 0
  return objects.map((obj) => {
    const next = { ...obj, x, y }
    if (direction === 'horizontal') x += obj.width + gap
    else y += obj.height + gap
    return next
  })
}

export function snap(value: number, grid: number): number {
  if (grid <= 0) return value
  return Math.round(value / grid) * grid
}

export function scaleObjects(
  objects: DesignObject[],
  from: { width: number; height: number },
  to: { width: number; height: number },
): DesignObject[] {
  const sx = to.width / from.width
  const sy = to.height / from.height
  const scale = Math.min(sx, sy)
  return objects.map((obj) => ({
    ...obj,
    x: obj.x * sx,
    y: obj.y * sy,
    width: Math.round(obj.width * scale),
    height: Math.round(obj.height * scale),
    fontSize: Math.max(8, Math.round(obj.fontSize * scale)),
    iconSize: Math.max(8, Math.round(obj.iconSize * scale)),
    radius: Math.round(obj.radius * scale),
    padding: Math.round(obj.padding * scale),
    innerBorderWidth: Math.max(0, Math.round((obj.innerBorderWidth ?? 0) * scale)),
    borderWidth: Math.max(0, Math.round((obj.borderWidth ?? 0) * scale)),
  }))
}
