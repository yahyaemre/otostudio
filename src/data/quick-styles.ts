import { defaultShadow } from '@/data/tokens'
import { makePressedShadow, makeState } from '@/lib/components/factory'
import type { DesignObject, DesignTokens, QuickStyle, SurfaceKind } from '@/types'
import { autoPressed, toRgba } from '@/utils/color'

function paint(
  obj: DesignObject,
  tokens: DesignTokens,
  normal: {
    bg: string
    fg: string
    border: string
    shadow?: DesignObject['states']['normal']['shadow']
    surface?: SurfaceKind
    borderWidth?: number
    bindTint?: boolean
  },
): DesignObject {
  const surface = normal.surface ?? 'solid'
  const tint = normal.bg === 'transparent' ? tokens.colors.primary : normal.bg
  const pressedBg = surface === 'glass' ? tint : autoPressed(tint)
  const shadow = normal.shadow ?? defaultShadow('soft')
  const glassShadow =
    surface === 'glass'
      ? { ...shadow, enabled: true, blur: 14, offsetY: 5, color: 'rgba(8,10,16,0.22)' }
      : shadow
  const bindings = { ...obj.bindings }
  if (surface === 'glass' && normal.bindTint) bindings.background = 'primary'
  if (surface === 'glass' && !normal.bindTint) delete bindings.background
  return {
    ...obj,
    surface,
    bindings,
    borderWidth:
      normal.borderWidth ??
      (normal.border === 'transparent' ? 0 : Math.max(obj.borderWidth, 1)),
    states: {
      ...obj.states,
      normal: makeState(normal.bg, normal.fg, {
        borderColor: normal.border,
        iconColor: normal.fg,
        shadow: glassShadow,
      }),
      pressed: makeState(pressedBg, normal.fg === tokens.colors.primary ? '#FFFFFF' : normal.fg, {
        borderColor: surface === 'glass' ? toRgba('#FFFFFF', 0.22) : pressedBg,
        iconColor: normal.fg === tokens.colors.primary ? '#FFFFFF' : normal.fg,
        shadow: makePressedShadow(glassShadow),
      }),
    },
  }
}

export const QUICK_STYLES: QuickStyle[] = [
  {
    id: 'solid',
    name: 'Solid',
    apply: (obj, tokens) =>
      paint(obj, tokens, { bg: tokens.colors.primary, fg: '#FFFFFF', border: tokens.colors.primary, surface: 'solid' }),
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
        surface: 'solid',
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
        surface: 'solid',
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
        surface: 'solid',
      }),
  },
  {
    id: 'dark',
    name: 'Dark',
    apply: (obj, tokens) => paint(obj, tokens, { bg: '#2A2622', fg: '#F4EFE8', border: '#3A342E', surface: 'solid' }),
  },
  {
    id: 'power-on',
    name: 'Power On',
    apply: (obj, tokens) => paint(obj, tokens, { bg: '#2F6F4E', fg: '#FFFFFF', border: '#2F6F4E', surface: 'solid' }),
  },
  {
    id: 'power-off',
    name: 'Power Off',
    apply: (obj, tokens) => paint(obj, tokens, { bg: '#A33B2A', fg: '#FFFFFF', border: '#A33B2A', surface: 'solid' }),
  },
  {
    id: 'light',
    name: 'Light',
    apply: (obj, tokens) =>
      paint(obj, tokens, { bg: '#FFFFFF', fg: '#1C1916', border: '#E4DDD3', surface: 'solid' }),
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
        surface: 'solid',
      }),
  },
  {
    id: 'liquid-glass',
    name: 'Liquid Glass',
    apply: (obj, tokens) =>
      paint(obj, tokens, {
        bg: tokens.colors.primary,
        fg: '#FFFFFF',
        border: toRgba('#FFFFFF', 0.38),
        surface: 'glass',
        borderWidth: Math.max(1, obj.borderWidth || 1),
        bindTint: true,
      }),
  },
  {
    id: 'glass-power-on',
    name: 'Glass Power On',
    apply: (obj, tokens) =>
      paint(obj, tokens, {
        bg: '#30D158',
        fg: '#FFFFFF',
        border: toRgba('#FFFFFF', 0.4),
        surface: 'glass',
        borderWidth: Math.max(1, obj.borderWidth || 1),
      }),
  },
  {
    id: 'glass-power-off',
    name: 'Glass Power Off',
    apply: (obj, tokens) =>
      paint(obj, tokens, {
        bg: '#FF453A',
        fg: '#FFFFFF',
        border: toRgba('#FFFFFF', 0.4),
        surface: 'glass',
        borderWidth: Math.max(1, obj.borderWidth || 1),
      }),
  },
]
