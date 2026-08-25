import { DEVICE_PROFILES } from '@/data/device-profiles'
import { darkTokens } from '@/data/tokens'
import { fromPreset } from '@/lib/components/factory'
import type { Page, Project } from '@/types'
import { uid } from '@/utils/id'

export function buildStarterPage(
  name: string,
  profileId: string,
  tokens = darkTokens(),
  canvas = { width: 1280, height: 800 },
): Page {
  const profile = DEVICE_PROFILES.find((item) => item.id === profileId)
  const starter = profile?.starterPages[0]
  const presets = (starter?.componentIds ?? [])
    .map((id) => profile?.components.find((item) => item.id === id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item))

  const objects = presets.map((preset, index) => {
    const obj = fromPreset(preset, tokens)
    const col = index % 4
    const row = Math.floor(index / 4)
    obj.x = 80 + col * (obj.width + 20)
    obj.y = 140 + row * (obj.height + 20)
    return obj
  })

  if (name) {
    const title = fromPreset(
      { id: 'title', type: 'label', label: name, group: 'system' },
      tokens,
    )
    title.x = 80
    title.y = 56
    title.width = Math.min(520, canvas.width - 160)
    title.height = 40
    title.fontSize = 28
    title.fontWeight = 600
    title.textAlign = 'left'
    title.states.normal.textColor = tokens.colors.text
    title.states.pressed.textColor = tokens.colors.text
    objects.unshift(title)
  }

  return { id: uid('page'), name: starter?.name ?? name, thumbnail: null, objects }
}

export function createConferenceDemo(): Project {
  const tokens = darkTokens()
  const page = buildStarterPage('Conference Room', 'conference-room', tokens, {
    width: 1280,
    height: 800,
  })
  page.name = 'Home'
  const now = new Date().toISOString()
  return {
    version: 1,
    id: uid('proj'),
    name: 'Conference Room Demo',
    createdAt: now,
    modifiedAt: now,
    thumbnail: null,
    componentCount: page.objects.length,
    canvasWidth: 1280,
    canvasHeight: 800,
    deviceProfileId: 'conference-room',
    theme: 'dark',
    background: { kind: 'solid', color: '#161310', color2: '#221E1A', imageSrc: null },
    tokens,
    pages: [page],
    activePageId: page.id,
    styles: [],
    assets: [],
    fonts: [{ family: 'Inter', category: 'sans-serif', source: 'google' }],
    guides: [],
  }
}
