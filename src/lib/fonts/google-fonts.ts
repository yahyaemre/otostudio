import { FONT_CATALOG } from '@/data/fonts'
import type { FontReference } from '@/types'

const loaded = new Set<string>()
const SYSTEM = new Set(['system-ui', 'ui-sans-serif', 'Georgia', 'ui-monospace'])

export function googleCssUrl(family: string, weights = [400, 500, 600, 700]): string {
  const fam = family.replace(/ /g, '+')
  const axis = weights.join(';')
  return `https://fonts.googleapis.com/css2?family=${fam}:wght@${axis}&display=swap`
}

export async function loadGoogleFont(family: string): Promise<void> {
  if (loaded.has(family) || SYSTEM.has(family)) return
  const id = `ot-font-${family.replace(/\s+/g, '-')}`
  if (!document.getElementById(id)) {
    const link = document.createElement('link')
    link.id = id
    link.rel = 'stylesheet'
    link.href = googleCssUrl(family)
    document.head.appendChild(link)
  }
  loaded.add(family)
  try {
    await document.fonts.load(`500 16px "${family}"`)
    await document.fonts.ready
  } catch {
    // Offline — canvas falls back to system fonts.
  }
}

export async function fetchGoogleCatalog(): Promise<{ fonts: FontReference[]; error: string | null }> {
  const key = import.meta.env.VITE_GOOGLE_FONTS_API_KEY
  if (!key) return { fonts: FONT_CATALOG, error: null }
  try {
    const res = await fetch(
      `https://www.googleapis.com/webfonts/v1/webfonts?sort=popularity&key=${encodeURIComponent(key)}`,
    )
    if (!res.ok) throw new Error('Fonts API unavailable')
    const data = (await res.json()) as { items: Array<{ family: string; category: string }> }
    const remote = data.items.map((item) => ({
      family: item.family,
      category: item.category,
      source: 'google' as const,
    }))
    const seen = new Set(remote.map((item) => item.family))
    return { fonts: [...remote, ...FONT_CATALOG.filter((item) => !seen.has(item.family))], error: null }
  } catch {
    return { fonts: FONT_CATALOG, error: null }
  }
}

export function searchFonts(
  fonts: FontReference[],
  query: string,
  category: string | 'all',
  sort: 'popular' | 'alpha' | 'trending',
): FontReference[] {
  const q = query.trim().toLowerCase()
  let list = fonts.filter((font) => {
    if (category !== 'all' && font.category !== category) return false
    if (q && !font.family.toLowerCase().includes(q)) return false
    return true
  })
  if (sort === 'alpha') list = [...list].sort((a, b) => a.family.localeCompare(b.family))
  return list
}
