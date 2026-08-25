import type { CanvasEngine } from '@/lib/canvas/engine'

let engine: CanvasEngine | null = null

export function setCanvasEngine(next: CanvasEngine | null) {
  engine = next
}

export function getCanvasEngine(): CanvasEngine | null {
  return engine
}
