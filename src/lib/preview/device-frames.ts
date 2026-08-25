import type { DeviceFrame, ScreenPreset } from '@/types'

export const IPAD_FRAMES: Record<Exclude<DeviceFrame, 'none'>, ScreenPreset> = {
  'ipad-landscape': { id: 'ipad-landscape', name: 'iPad Landscape', width: 1366, height: 1024 },
  'ipad-portrait': { id: 'ipad-portrait', name: 'iPad Portrait', width: 1024, height: 1366 },
}

export const ATEN_TARGETS: ScreenPreset[] = [
  { id: 'aten-10', name: 'ATEN 10"', width: 1280, height: 800 },
  { id: 'aten-7', name: 'ATEN 7"', width: 1024, height: 600 },
]

export function mapRect(
  rect: { x: number; y: number; width: number; height: number },
  from: { width: number; height: number },
  to: { width: number; height: number },
) {
  const sx = to.width / from.width
  const sy = to.height / from.height
  const scale = Math.min(sx, sy)
  return {
    x: Math.round(rect.x * sx),
    y: Math.round(rect.y * sy),
    width: Math.round(rect.width * scale),
    height: Math.round(rect.height * scale),
  }
}

export function formatPx(n: number) {
  return `${Math.round(n)} px`
}

export function wellSize(
  availW: number,
  availH: number,
  designW: number,
  designH: number,
) {
  const scale = Math.min(availW / designW, availH / designH)
  return {
    width: Math.max(1, Math.round(designW * scale)),
    height: Math.max(1, Math.round(designH * scale)),
  }
}
