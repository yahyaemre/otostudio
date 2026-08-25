import type { DesignObject } from '@/types'

let pending: DesignObject | null = null

export function setDragObject(obj: DesignObject): void {
  pending = obj
}

export function takeDragObject(): DesignObject | null {
  const next = pending
  pending = null
  return next
}
