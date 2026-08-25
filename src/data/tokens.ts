import type { DesignTokens, ShadowStyle } from '@/types'

export const defaultShadow = (kind: ShadowStyle['kind'] = 'soft'): ShadowStyle => {
  if (kind === 'none') {
    return { enabled: false, kind, color: 'rgba(28,25,22,0.16)', blur: 0, spread: 0, offsetX: 0, offsetY: 0 }
  }
  if (kind === 'medium') {
    return { enabled: true, kind, color: 'rgba(28,25,22,0.18)', blur: 12, spread: 0, offsetX: 0, offsetY: 6 }
  }
  if (kind === 'hard') {
    return { enabled: true, kind, color: 'rgba(28,25,22,0.28)', blur: 4, spread: 0, offsetX: 0, offsetY: 3 }
  }
  if (kind === 'inset') {
    return { enabled: true, kind, color: 'rgba(28,25,22,0.22)', blur: 8, spread: 0, offsetX: 0, offsetY: 2 }
  }
  if (kind === 'neumorphic') {
    return { enabled: true, kind, color: 'rgba(28,25,22,0.16)', blur: 14, spread: 0, offsetX: 4, offsetY: 6 }
  }
  return { enabled: true, kind: 'soft', color: 'rgba(28,25,22,0.14)', blur: 10, spread: 0, offsetX: 0, offsetY: 4 }
}

export const lightTokens = (): DesignTokens => ({
  colors: {
    primary: '#E85D04',
    secondary: '#1C1916',
    accent: '#F48C06',
    background: '#F3EFE8',
    surface: '#FFFCF8',
    text: '#1C1916',
    muted: '#6F675F',
    border: '#E4DDD3',
    pressed: '#C24A00',
    disabled: '#C8C1B8',
  },
  fontFamily: 'Inter',
  fontSize: 15,
  fontWeight: 500,
  radius: 16,
  buttonHeight: 52,
  buttonWidth: 168,
  iconSize: 18,
  shadow: defaultShadow('soft'),
  touchMin: 48,
})

export const darkTokens = (): DesignTokens => ({
  ...lightTokens(),
  colors: {
    primary: '#E85D04',
    secondary: '#ECE7E0',
    accent: '#F48C06',
    background: '#161310',
    surface: '#221E1A',
    text: '#F4EFE8',
    muted: '#A79E94',
    border: '#3A342E',
    pressed: '#C24A00',
    disabled: '#5A524A',
  },
})
