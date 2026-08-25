import { isSafeIconName, isSafeMediaSrc, safeCssColor, safeFontFamily, sanitizeMediaSrc } from '@/lib/security/media'
import type { Asset, DesignObject, Project } from '@/types'

function scrubObject(obj: DesignObject): DesignObject {
  const src = sanitizeMediaSrc(obj.src)
  const icon = obj.icon
    ? {
        ...obj.icon,
        name: isSafeIconName(obj.icon.name) ? obj.icon.name : 'mdi:square-outline',
        svg: undefined,
      }
    : null
  return {
    ...obj,
    fontFamily: safeFontFamily(obj.fontFamily),
    src,
    icon: icon ?? null,
    states: {
      normal: {
        ...obj.states.normal,
        background: obj.states.normal.background === 'transparent' ? 'transparent' : safeCssColor(obj.states.normal.background),
        textColor: safeCssColor(obj.states.normal.textColor, '#F4EFE8'),
        borderColor: safeCssColor(obj.states.normal.borderColor),
        iconColor: safeCssColor(obj.states.normal.iconColor, '#F4EFE8'),
      },
      pressed: {
        ...obj.states.pressed,
        background: obj.states.pressed.background === 'transparent' ? 'transparent' : safeCssColor(obj.states.pressed.background),
        textColor: safeCssColor(obj.states.pressed.textColor, '#F4EFE8'),
        borderColor: safeCssColor(obj.states.pressed.borderColor),
        iconColor: safeCssColor(obj.states.pressed.iconColor, '#F4EFE8'),
      },
      disabled: {
        ...obj.states.disabled,
        background: obj.states.disabled.background === 'transparent' ? 'transparent' : safeCssColor(obj.states.disabled.background),
        textColor: safeCssColor(obj.states.disabled.textColor, '#FFFFFF'),
        borderColor: safeCssColor(obj.states.disabled.borderColor),
        iconColor: safeCssColor(obj.states.disabled.iconColor, '#FFFFFF'),
      },
    },
  }
}

function scrubAsset(asset: Asset): Asset | null {
  const src = sanitizeMediaSrc(asset.src)
  if (!src) return null
  return { ...asset, src }
}

export function sanitizeProject(data: Project): Project {
  const assets = (data.assets ?? []).map(scrubAsset).filter((item): item is Asset => Boolean(item))
  return {
    ...data,
    thumbnail: isSafeMediaSrc(data.thumbnail) ? data.thumbnail : null,
    background: {
      ...data.background,
      color: safeCssColor(data.background?.color ?? '#161310'),
      color2: safeCssColor(data.background?.color2 ?? '#221E1A'),
      imageSrc: sanitizeMediaSrc(data.background?.imageSrc ?? null),
    },
    assets,
    pages: (data.pages ?? []).map((page) => ({
      ...page,
      thumbnail: isSafeMediaSrc(page.thumbnail) ? page.thumbnail : null,
      objects: (page.objects ?? []).map(scrubObject),
    })),
  }
}

export function parseJsonReviver(_key: string, value: unknown) {
  if (_key === '__proto__' || _key === 'prototype' || _key === 'constructor') return undefined
  return value
}
