export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const clean = hex.replace('#', '').trim()
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : clean
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null
  return {
    r: Number.parseInt(full.slice(0, 2), 16),
    g: Number.parseInt(full.slice(2, 4), 16),
    b: Number.parseInt(full.slice(4, 6), 16),
  }
}

export function rgbToHex(r: number, g: number, b: number): string {
  const to = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0')
  return `#${to(r)}${to(g)}${to(b)}`.toUpperCase()
}

export function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const rn = r / 255
  const gn = g / 255
  const bn = b / 255
  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  const l = (max + min) / 2
  if (max === min) return { h: 0, s: 0, l }
  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  let h = 0
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0)
  else if (max === gn) h = (bn - rn) / d + 2
  else h = (rn - gn) / d + 4
  return { h: h * 60, s, l }
}

export function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  const hue = ((h % 360) + 360) % 360
  const c = (1 - Math.abs(2 * l - 1)) * s
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1))
  const m = l - c / 2
  let r = 0
  let g = 0
  let b = 0
  if (hue < 60) [r, g, b] = [c, x, 0]
  else if (hue < 120) [r, g, b] = [x, c, 0]
  else if (hue < 180) [r, g, b] = [0, c, x]
  else if (hue < 240) [r, g, b] = [0, x, c]
  else if (hue < 300) [r, g, b] = [x, 0, c]
  else [r, g, b] = [c, 0, x]
  return { r: (r + m) * 255, g: (g + m) * 255, b: (b + m) * 255 }
}

export function parseColor(input: string): { r: number; g: number; b: number } | null {
  const hex = hexToRgb(input)
  if (hex) return hex
  const rgb = input.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i)
  if (rgb) {
    return { r: Number(rgb[1]), g: Number(rgb[2]), b: Number(rgb[3]) }
  }
  return null
}

export function toRgba(input: string, alpha: number): string {
  const rgb = parseColor(input)
  if (!rgb) return `rgba(255,255,255,${clamp(alpha, 0, 1)})`
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${clamp(alpha, 0, 1)})`
}

export function toHex(input: string, fallback = '#E85D04'): string {
  const rgb = parseColor(input)
  if (!rgb) return fallback
  return rgbToHex(rgb.r, rgb.g, rgb.b)
}

export function mixHex(a: string, b: string, amount: number): string {
  const left = parseColor(a)
  const right = parseColor(b)
  if (!left || !right) return a
  const t = clamp(amount, 0, 1)
  return rgbToHex(
    left.r + (right.r - left.r) * t,
    left.g + (right.g - left.g) * t,
    left.b + (right.b - left.b) * t,
  )
}

export function adjustColor(
  hex: string,
  opts: { lightness?: number; saturation?: number },
): string {
  const rgb = parseColor(hex)
  if (!rgb) return hex
  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b)
  const next = hslToRgb(
    hsl.h,
    clamp(hsl.s + (opts.saturation ?? 0), 0, 1),
    clamp(hsl.l + (opts.lightness ?? 0), 0, 1),
  )
  return rgbToHex(next.r, next.g, next.b)
}

export function autoPressed(hex: string, brightness = -0.12, saturation = 0.04): string {
  return adjustColor(hex, { lightness: brightness, saturation })
}

export function relativeLuminance(hex: string): number {
  const rgb = parseColor(hex)
  if (!rgb) return 0
  const lin = [rgb.r, rgb.g, rgb.b].map((channel) => {
    const c = channel / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * lin[0]! + 0.7152 * lin[1]! + 0.0722 * lin[2]!
}

export function contrastRatio(a: string, b: string): number {
  const l1 = relativeLuminance(a)
  const l2 = relativeLuminance(b)
  const [hi, lo] = l1 >= l2 ? [l1, l2] : [l2, l1]
  return (hi + 0.05) / (lo + 0.05)
}

export function isDark(hex: string): boolean {
  return relativeLuminance(hex) < 0.32
}

export function formatRgb(hex: string): string {
  const rgb = parseColor(hex)
  if (!rgb) return hex
  return `${rgb.r}, ${rgb.g}, ${rgb.b}`
}

export function formatHsl(hex: string): string {
  const rgb = parseColor(hex)
  if (!rgb) return hex
  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b)
  return `${Math.round(hsl.h)}° ${Math.round(hsl.s * 100)}% ${Math.round(hsl.l * 100)}%`
}
