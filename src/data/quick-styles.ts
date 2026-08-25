import { defaultShadow } from '@/data/tokens'
import { makePressedShadow, makeState } from '@/lib/components/factory'
import type { DesignObject, DesignTokens, QuickStyle } from '@/types'
import { autoPressed } from '@/utils/color'

function paint(
  obj: DesignObject,
  tokens: DesignTokens,
  normal: { bg: string; fg: string; border: string; shadow?: DesignObject['states']['normal']['shadow'] },
): DesignObject {
  const pressedBg = autoPressed(normal.bg === 'transparent' ? tokens.colors.primary : normal.bg)
  const shadow = normal.shadow ?? defaultShadow('soft')
  return {
    ...obj,
    borderWidth: normal.border === 'transparent' ? 0 : Math.max(obj.borderWidth, 1),
    states: {
      ...obj.states,
      normal: makeState(normal.bg, normal.fg, {
        borderColor: normal.border,
        iconColor: normal.fg,
        shadow,
      }),
      pressed: makeState(pressedBg, normal.fg === tokens.colors.primary ? '#FFFFFF' : normal.fg, {
        borderColor: pressedBg,
        iconColor: normal.fg === tokens.colors.primary ? '#FFFFFF' : normal.fg,
        shadow: makePressedShadow(shadow),
      }),
    },
  }
}

export const QUICK_STYLES: QuickStyle[] = [
  {
    id: 'solid',
    name: 'Solid',
    apply: (obj, tokens) =>
      paint(obj, tokens, { bg: tokens.colors.primary, fg: '#FFFFFF', border: tokens.colors.primary }),
  },
  {
    id: 'outline',
    name: 'Outline',
    apply: (obj, tokens) =>
      paint(obj, tokens, {
        bg: 'transparent',
        fg: tokens.colors.primary,
        border: tokens.colors.primary,
        shadow: defaultShadow('none'),
      }),
  },
  {
    id: 'ghost',
    name: 'Ghost',
    apply: (obj, tokens) =>
      paint(obj, tokens, {
        bg: '#F8ECE3',
        fg: tokens.colors.primary,
        border: '#E9C8B0',
        shadow: defaultShadow('none'),
      }),
  },
  {
    id: 'soft',
    name: 'Soft',
    apply: (obj, tokens) =>
      paint(obj, tokens, {
        bg: tokens.colors.surface,
        fg: tokens.colors.text,
        border: tokens.colors.border,
      }),
  },
  {
    id: 'dark',
    name: 'Dark',
    apply: (obj, tokens) =>
      paint(obj, tokens, { bg: '#2A2622', fg: '#F4EFE8', border: '#3A342E' }),
  },
  {
    id: 'power-on',
    name: 'Power On',
    apply: (obj, _tokens) => paint(obj, _tokens, { bg: '#2F6F4E', fg: '#FFFFFF', border: '#2F6F4E' }),
  },
  {
    id: 'power-off',
    name: 'Power Off',
    apply: (obj, _tokens) => paint(obj, _tokens, { bg: '#A33B2A', fg: '#FFFFFF', border: '#A33B2A' }),
  },
  {
    id: 'light',
    name: 'Light',
    apply: (obj, tokens) =>
      paint(obj, tokens, { bg: '#FFFFFF', fg: '#1C1916', border: '#E4DDD3' }),
  },
  {
    id: 'neumorphic',
    name: 'Neumorphic',
    apply: (obj, tokens) =>
      paint(obj, tokens, {
        bg: tokens.colors.surface,
        fg: tokens.colors.text,
        border: tokens.colors.surface,
        shadow: defaultShadow('neumorphic'),
      }),
  },
]
