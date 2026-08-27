import { defaultShadow, lightTokens } from '@/data/tokens'
import type {
  ComponentStateStyle,
  ComponentType,
  DesignObject,
  DesignTokens,
  DeviceComponentPreset,
  IconPosition,
  ShadowStyle,
} from '@/types'
import { autoPressed } from '@/utils/color'
import { uid } from '@/utils/id'

export function makeState(
  background: string,
  textColor: string,
  extras: Partial<ComponentStateStyle> = {},
): ComponentStateStyle {
  return {
    background,
    textColor,
    borderColor: extras.borderColor ?? background,
    iconColor: extras.iconColor ?? textColor,
    opacity: extras.opacity ?? 1,
    shadow: extras.shadow ?? defaultShadow('soft'),
  }
}

export function makePressedShadow(base: ShadowStyle): ShadowStyle {
  return {
    ...base,
    kind: 'inset',
    enabled: true,
    blur: Math.max(4, base.blur - 2),
    offsetY: 2,
    color: 'rgba(28,25,22,0.28)',
  }
}

const TYPE_DEFAULTS: Record<
  ComponentType,
  { width: number; height: number; iconPosition: IconPosition; radius?: number }
> = {
  button: { width: 168, height: 52, iconPosition: 'left' },
  'icon-button': { width: 56, height: 56, iconPosition: 'only' },
  'text-button': { width: 140, height: 40, iconPosition: 'none' },
  'image-button': { width: 168, height: 88, iconPosition: 'top' },
  label: { width: 220, height: 36, iconPosition: 'none', radius: 0 },
  toggle: { width: 168, height: 52, iconPosition: 'left' },
  slider: { width: 220, height: 36, iconPosition: 'none', radius: 99 },
  status: { width: 140, height: 36, iconPosition: 'left' },
  led: { width: 18, height: 18, iconPosition: 'none', radius: 99 },
  value: { width: 120, height: 56, iconPosition: 'none' },
  counter: { width: 100, height: 56, iconPosition: 'none' },
  divider: { width: 240, height: 2, iconPosition: 'none', radius: 99 },
  card: { width: 280, height: 160, iconPosition: 'none', radius: 18 },
  progress: { width: 220, height: 10, iconPosition: 'none', radius: 99 },
  segmented: { width: 280, height: 44, iconPosition: 'none' },
  image: { width: 200, height: 120, iconPosition: 'none', radius: 12 },
}

export function createObject(
  type: ComponentType,
  tokens: DesignTokens = lightTokens(),
  partial: Partial<DesignObject> = {},
): DesignObject {
  const defaults = TYPE_DEFAULTS[type]
  const primary = tokens.colors.primary
  const onPrimary = '#FFFFFF'
  const pressedBg = tokens.colors.pressed || autoPressed(primary)
  const isLabel = type === 'label' || type === 'value' || type === 'counter'
  const isChrome = type === 'divider' || type === 'progress' || type === 'slider' || type === 'led'

  const normal = makeState(
    isLabel ? 'transparent' : isChrome ? tokens.colors.surface : primary,
    isLabel ? tokens.colors.text : isChrome ? tokens.colors.text : onPrimary,
    {
      borderColor: isLabel ? 'transparent' : isChrome ? tokens.colors.border : primary,
      shadow: isLabel || type === 'text-button' || type === 'divider' ? defaultShadow('none') : defaultShadow('soft'),
    },
  )

  const pressed = makeState(pressedBg, onPrimary, {
    borderColor: pressedBg,
    shadow: makePressedShadow(normal.shadow),
  })

  if (isLabel) {
    pressed.background = 'transparent'
    pressed.textColor = tokens.colors.text
    pressed.borderColor = 'transparent'
    pressed.iconColor = tokens.colors.text
    pressed.shadow = defaultShadow('none')
  }

  const name = partial.name ?? partial.label ?? type
  return {
    id: partial.id ?? uid(type),
    name,
    x: 80,
    y: 80,
    width: defaults.width,
    height: defaults.height,
    rotation: 0,
    locked: false,
    hidden: false,
    groupId: null,
    label: partial.label ?? name,
    subtitle: '',
    icon: null,
    iconSize: tokens.iconSize,
    iconPosition: defaults.iconPosition,
    iconStroke: 1.75,
    iconRotation: 0,
    iconOpacity: 1,
    fontFamily: tokens.fontFamily,
    fontWeight: tokens.fontWeight,
    fontSize: type === 'label' ? 18 : type === 'value' ? 22 : tokens.fontSize,
    letterSpacing: 0,
    lineHeight: 1.2,
    textAlign: 'center',
    borderWidth: type === 'label' || type === 'text-button' ? 0 : 1,
    surface: 'solid',
    innerBorderWidth: 0,
    innerBorderColor: '#FFFFFF',
    radius: defaults.radius ?? tokens.radius,
    padding: 14,
    styleId: null,
    bindings: isLabel || isChrome ? {} : { background: 'primary', borderColor: 'primary' },
    states: {
      normal,
      pressed,
      disabled: makeState(tokens.colors.disabled, '#FFFFFF', {
        opacity: 0.55,
        shadow: defaultShadow('none'),
      }),
    },
    orientation: type === 'slider' ? 'horizontal' : 'horizontal',
    min: 0,
    max: 100,
    value: type === 'slider' || type === 'progress' ? 62 : 0,
    trackColor: tokens.colors.border,
    thumbColor: tokens.colors.primary,
    toggleOn: false,
    src: null,
    imageOpacity: 1,
    options: type === 'segmented' ? ['A', 'B', 'C'] : [],
    selectedIndex: 0,
    statusTone: 'idle',
    ...partial,
    type,
  }
}

export function fromPreset(preset: DeviceComponentPreset, tokens: DesignTokens): DesignObject {
  const type = preset.type
  const icon = preset.icon
    ? { provider: 'iconify' as const, name: preset.icon }
    : null
  const size =
    preset.width && preset.height
      ? { width: preset.width, height: preset.height }
      : preset.iconPosition === 'only'
        ? { width: 56, height: 56 }
        : type === 'slider'
          ? { width: 220, height: 36 }
          : {}
  const obj = createObject(type, tokens, {
    name: preset.name ?? preset.label,
    label: preset.label,
    icon,
    iconPosition: preset.iconPosition ?? (icon ? 'left' : 'none'),
    ...size,
  })
  if (!preset.fill) return obj
  const fill = preset.fill
  const ink = preset.iconColor ?? '#FFFFFF'
  const pressedBg = autoPressed(fill)
  return {
    ...obj,
    bindings: {},
    states: {
      ...obj.states,
      normal: makeState(fill, ink, { borderColor: fill, iconColor: ink }),
      pressed: makeState(pressedBg, ink, {
        borderColor: pressedBg,
        iconColor: ink,
        shadow: makePressedShadow(obj.states.normal.shadow),
      }),
    },
  }
}

export function cloneObject(obj: DesignObject, offset = 16): DesignObject {
  return {
    ...obj,
    id: uid(obj.type),
    x: obj.x + offset,
    y: obj.y + offset,
    name: obj.name,
    states: {
      normal: { ...obj.states.normal, shadow: { ...obj.states.normal.shadow } },
      pressed: { ...obj.states.pressed, shadow: { ...obj.states.pressed.shadow } },
      disabled: { ...obj.states.disabled, shadow: { ...obj.states.disabled.shadow } },
    },
    bindings: { ...obj.bindings },
    options: [...obj.options],
    icon: obj.icon ? { ...obj.icon } : null,
  }
}

export function applyTokensToObject(obj: DesignObject, tokens: DesignTokens): DesignObject {
  const next = { ...obj, bindings: { ...obj.bindings } }
  const assign = (key: 'background' | 'textColor' | 'borderColor' | 'iconColor') => {
    const token = obj.bindings[key]
    if (!token) return
    next.states = {
      normal: { ...next.states.normal, [key]: tokens.colors[token] },
      pressed: {
        ...next.states.pressed,
        [key]: key === 'background' ? tokens.colors.pressed : tokens.colors[token],
      },
      disabled: { ...next.states.disabled },
    }
  }
  assign('background')
  assign('textColor')
  assign('borderColor')
  assign('iconColor')
  return next
}

export function objectToStyle(obj: DesignObject, name: string): import('@/types').SavedStyle {
  return {
    id: uid('style'),
    name,
    radius: obj.radius,
    borderWidth: obj.borderWidth,
    surface: obj.surface ?? 'solid',
    innerBorderWidth: obj.innerBorderWidth ?? 0,
    innerBorderColor: obj.innerBorderColor ?? '#FFFFFF',
    fontFamily: obj.fontFamily,
    fontWeight: obj.fontWeight,
    fontSize: obj.fontSize,
    iconSize: obj.iconSize,
    iconPosition: obj.iconPosition,
    padding: obj.padding,
    states: {
      normal: { ...obj.states.normal, shadow: { ...obj.states.normal.shadow } },
      pressed: { ...obj.states.pressed, shadow: { ...obj.states.pressed.shadow } },
      disabled: { ...obj.states.disabled, shadow: { ...obj.states.disabled.shadow } },
    },
  }
}

export function applyStyleToObject(obj: DesignObject, style: import('@/types').SavedStyle): DesignObject {
  return {
    ...obj,
    styleId: style.id,
    radius: style.radius,
    borderWidth: style.borderWidth,
    surface: style.surface ?? 'solid',
    innerBorderWidth: style.innerBorderWidth ?? 0,
    innerBorderColor: style.innerBorderColor ?? obj.innerBorderColor ?? '#FFFFFF',
    fontFamily: style.fontFamily,
    fontWeight: style.fontWeight,
    fontSize: style.fontSize,
    iconSize: style.iconSize,
    iconPosition: obj.iconPosition === 'only' ? 'only' : style.iconPosition,
    padding: style.padding,
    states: {
      normal: { ...style.states.normal, shadow: { ...style.states.normal.shadow } },
      pressed: { ...style.states.pressed, shadow: { ...style.states.pressed.shadow } },
      disabled: { ...style.states.disabled, shadow: { ...style.states.disabled.shadow } },
    },
  }
}

export function swapType(obj: DesignObject, type: ComponentType, tokens: DesignTokens): DesignObject {
  const next = createObject(type, tokens, {
    ...obj,
    type,
    id: obj.id,
    x: obj.x,
    y: obj.y,
    name: obj.name,
    label: obj.label,
    icon: obj.icon,
    fontFamily: obj.fontFamily,
    fontWeight: obj.fontWeight,
    fontSize: obj.fontSize,
    states: obj.states,
  })
  if (type === 'icon-button') {
    next.width = 56
    next.height = 56
    next.iconPosition = 'only'
  }
  if (type === 'button') {
    next.iconPosition = obj.icon ? 'left' : 'none'
  }
  return next
}
