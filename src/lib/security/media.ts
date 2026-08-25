/** Local-only media and import guards. No remote URLs, no scriptable SVG. */

export const MAX_PROJECT_BYTES = 20 * 1024 * 1024
export const MAX_ASSET_BYTES = 8 * 1024 * 1024

const SAFE_DATA_IMAGE =
  /^data:image\/(png|jpe?g|gif|webp|svg\+xml);base64,[a-z0-9+/=\s]+$/i

export function isSafeCssColor(value: string): boolean {
  const v = value.trim()
  return (
    v === 'transparent' ||
    /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(v) ||
    /^rgba?\(\s*[\d.]+\s*,\s*[\d.]+\s*,\s*[\d.]+(?:\s*,\s*[\d.]+)?\s*\)$/i.test(v)
  )
}

export function safeCssColor(value: string, fallback = '#1C1916'): string {
  return isSafeCssColor(value) ? value.trim() : fallback
}

export function isSafeFontFamily(value: string): boolean {
  return /^[A-Za-z0-9][A-Za-z0-9 \-]{0,79}$/.test(value.trim())
}

export function safeFontFamily(value: string, fallback = 'IBM Plex Sans'): string {
  const family = value.trim()
  return isSafeFontFamily(family) ? family : fallback
}

export function isSafeIconName(value: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*:[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(value.trim())
}

export function isSafeMediaSrc(src: string | null | undefined): src is string {
  if (!src || typeof src !== 'string' || src.length > MAX_ASSET_BYTES * 2) return false
  if (src.startsWith('blob:')) return true
  return SAFE_DATA_IMAGE.test(src.replace(/\s/g, ''))
}

export function sanitizeSvgMarkup(svg: string): string {
  if (!svg.toLowerCase().includes('<svg')) return ''
  return svg
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
    .replace(/<object[\s\S]*?<\/object>/gi, '')
    .replace(/<embed[\s\S]*?>/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/data:text\/html/gi, '')
}

function utf8ToBase64(text: string): string {
  const bytes = new TextEncoder().encode(text)
  let bin = ''
  for (const byte of bytes) bin += String.fromCharCode(byte)
  return btoa(bin)
}

function decodeDataSvg(src: string): string | null {
  const match = src.match(/^data:image\/svg\+xml;base64,([a-z0-9+/=\s]+)$/i)
  if (!match) return null
  try {
    return atob(match[1]!.replace(/\s/g, ''))
  } catch {
    return null
  }
}

export function sanitizeMediaSrc(src: string | null | undefined): string | null {
  if (!isSafeMediaSrc(src)) return null
  if (src.startsWith('data:image/svg+xml')) {
    const decoded = decodeDataSvg(src)
    if (!decoded) return null
    const clean = sanitizeSvgMarkup(decoded)
    if (!clean || /<script|javascript:/i.test(clean)) return null
    return `data:image/svg+xml;base64,${utf8ToBase64(clean)}`
  }
  return src
}
