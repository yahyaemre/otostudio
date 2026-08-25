const memory = new Map<string, string>()

function recolorSvg(svg: string, color: string): string {
  return svg
    .replace(/currentColor/g, color)
    .replace(/stroke="#[0-9a-fA-F]{3,8}"/g, `stroke="${color}"`)
    .replace(/fill="#[0-9a-fA-F]{3,8}"/g, (match) =>
      match.toLowerCase().includes('#fff') || match.toLowerCase().includes('#000') === false
        ? `fill="${color}"`
        : match,
    )
}

const LOCAL_PATHS: Record<string, string> = {
  'mdi:power': 'M12 3v9m7.07-6.07A9 9 0 1 1 4.93 5.93',
  'mdi:home': 'M4 10.5 12 4l8 6.5V20h-5v-6H9v6H4z',
  'mdi:arrow-left': 'M19 12H5m0 0 6 6M5 12l6-6',
  'mdi:arrow-right': 'M5 12h14m0 0-6 6m6-6-6-6',
  'mdi:arrow-up': 'M12 19V5m0 0 6 6M12 5l-6 6',
  'mdi:arrow-down': 'M12 5v14m0 0 6-6m-6 6-6-6',
  'mdi:volume-high': 'M4 10v4h4l5 4V6L8 10H4zm12.5 2a3.5 3.5 0 0 0-1.8-3M18 12a6 6 0 0 0-3-5.2M20.2 12a8.5 8.5 0 0 0-4.2-7.4',
  'mdi:plus': 'M12 5v14M5 12h14',
  'mdi:minus': 'M5 12h14',
  'mdi:play': 'M8 5v14l11-7z',
  'mdi:pause': 'M7 5h4v14H7zM13 5h4v14h-4z',
  'mdi:stop': 'M6 6h12v12H6z',
  'mdi:close': 'M6 6l12 12M18 6 6 18',
  'mdi:power-standby': 'M12 4v8m7.07-5.07A9 9 0 1 1 4.93 6.93',
  'mdi:check-bold': 'M5 12l5 5L20 7',
  'mdi:alert': 'M12 9v4m0 4h.01M10.3 5.2 2.8 18a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3L13.7 5.2a2 2 0 0 0-3.4 0z',
  'mdi:volume-minus': 'M4 10v4h4l5 4V6L8 10H4zm11 2h6',
  'mdi:volume-off': 'M4 10v4h4l5 4V6L8 10H4zm11 1 6 6m0-6-6 6',
  'mdi:cctv': 'M4 8h11l5-3v10l-5-3H4zM7 18h10',
  'mdi:magnify-plus-outline': 'M10.5 6.5v8M6.5 10.5h8M16 16l4 4M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15z',
  'mdi:magnify-minus-outline': 'M6.5 10.5h8M16 16l4 4M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15z',
  'mdi:video-input-hdmi': 'M7 4h10v4h2v5l-3 7H8l-3-7V8h2z',
  'mdi:bookmark-outline': 'M7 4h10v16l-5-3-5 3z',
}

function fallbackSvg(icon: string, color: string, size: number): string {
  const d = LOCAL_PATHS[icon] ?? 'M6 12h12M12 6v12'
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${d.split(/(?=[A-Z])/).length ? `<path d="${d}"/>` : ''}</svg>`
}

export async function loadIconSvg(name: string, color: string, size: number): Promise<string> {
  const key = `${name}|${color}|${size}`
  const hit = memory.get(key)
  if (hit) return hit

  const [prefix, body] = name.includes(':') ? name.split(':') : ['mdi', name]
  const url = `https://api.iconify.design/${encodeURIComponent(prefix!)}/${encodeURIComponent(body!)}.svg?color=${encodeURIComponent(color)}&height=${size}`
  try {
    const res = await fetch(url)
    if (!res.ok) throw new Error('icon')
    const svg = recolorSvg(await res.text(), color)
    memory.set(key, svg)
    return svg
  } catch {
    const svg = fallbackSvg(name, color, size)
    memory.set(key, svg)
    return svg
  }
}

export interface IconSearchHit {
  name: string
  prefix: string
}

export async function searchIcons(query: string): Promise<IconSearchHit[]> {
  const q = query.trim()
  if (!q) {
    return [
      'mdi:power',
      'mdi:volume-plus',
      'mdi:volume-minus',
      'mdi:plus',
      'mdi:minus',
      'mdi:home',
      'mdi:play',
      'mdi:pause',
      'mdi:cog-outline',
      'mdi:volume-high',
      'mdi:cctv',
      'mdi:video-input-hdmi',
      'mdi:arrow-left',
      'mdi:arrow-right',
      'mdi:magnify-plus-outline',
      'mdi:monitor',
      'mdi:microphone',
      'mdi:lock-outline',
    ].map((name) => {
      const [prefix, icon] = name.split(':')
      return { prefix: prefix!, name: `${prefix}:${icon}` }
    })
  }
  try {
    const res = await fetch(`https://api.iconify.design/search?query=${encodeURIComponent(q)}&limit=48`)
    if (!res.ok) throw new Error('search')
    const data = (await res.json()) as { icons: string[] }
    return data.icons.map((full) => {
      const [prefix] = full.split(':')
      return { prefix: prefix ?? 'mdi', name: full }
    })
  } catch {
    return Object.keys(LOCAL_PATHS)
      .filter((name) => name.includes(q.toLowerCase()))
      .map((name) => ({ prefix: 'mdi', name }))
  }
}

export function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}
