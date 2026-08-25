import type { ScreenPreset, SizePreset } from '@/types'

export const SCREEN_PRESETS: ScreenPreset[] = [
  { id: 'ipad-landscape', name: 'iPad Landscape', width: 1366, height: 1024 },
  { id: 'ipad-portrait', name: 'iPad Portrait', width: 1024, height: 1366 },
  { id: 'touch-panel', name: 'Touch Panel', width: 1280, height: 800 },
  { id: 'aten-10', name: 'ATEN 10" Panel', width: 1280, height: 800 },
  { id: 'aten-7', name: 'ATEN 7" Panel', width: 1024, height: 600 },
  { id: 'full-hd', name: '1920 × 1080', width: 1920, height: 1080 },
  { id: 'wxga', name: '1280 × 800', width: 1280, height: 800 },
  { id: 'xga', name: '1024 × 768', width: 1024, height: 768 },
  { id: 'wvga', name: '800 × 480', width: 800, height: 480 },
  { id: 'desktop', name: 'Desktop', width: 1440, height: 900 },
  { id: 'custom', name: 'Custom', width: 1280, height: 800 },
]

export const SIZE_PRESETS: SizePreset[] = [
  { id: 'small', name: 'Small', width: 120, height: 40 },
  { id: 'medium', name: 'Medium', width: 168, height: 52 },
  { id: 'large', name: 'Large', width: 220, height: 64 },
  { id: 'xl', name: 'XL', width: 280, height: 76 },
  { id: 'icon', name: 'Icon', width: 56, height: 56 },
  { id: 'square', name: 'Square', width: 88, height: 88 },
]

export const GRID_PRESETS = [8, 10, 12, 16] as const
