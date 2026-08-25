import { getProfile } from '@/data/device-profiles'
import { buildStarterPage } from '@/data/sample-project'
import { darkTokens, lightTokens } from '@/data/tokens'
import { PROJECT_VERSION, type Project, type ThemeMode } from '@/types'
import { uid } from '@/utils/id'

export function createProject(opts: {
  name: string
  width: number
  height: number
  profileId: string
  theme: ThemeMode
}): Project {
  const tokens = opts.theme === 'light' ? lightTokens() : darkTokens()
  const profile = getProfile(opts.profileId)
  const page = buildStarterPage(opts.name, profile.id, tokens, {
    width: opts.width,
    height: opts.height,
  })
  const now = new Date().toISOString()
  return {
    version: PROJECT_VERSION,
    id: uid('proj'),
    name: opts.name.trim() || 'Untitled Project',
    createdAt: now,
    modifiedAt: now,
    thumbnail: null,
    componentCount: page.objects.length,
    canvasWidth: opts.width,
    canvasHeight: opts.height,
    deviceProfileId: profile.id,
    theme: opts.theme,
    background: {
      kind: 'solid',
      color: tokens.colors.background,
      color2: tokens.colors.surface,
      imageSrc: null,
    },
    tokens,
    pages: [page],
    activePageId: page.id,
    styles: [],
    assets: [],
    fonts: [{ family: tokens.fontFamily, category: 'sans-serif', source: 'google' }],
    guides: [],
  }
}
