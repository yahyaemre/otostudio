import {
  Circle,
  FabricImage,
  FabricText,
  Gradient,
  Group,
  Rect,
  Shadow,
  type FabricObject,
} from 'fabric'
import { loadGoogleFont } from '@/lib/fonts/google-fonts'
import { loadIconSvg, svgToDataUrl } from '@/lib/icons/iconify'
import type { ComponentStateStyle, DesignObject, EditorStateMode, ShadowStyle } from '@/types'
import { toRgba } from '@/utils/color'

function fabricShadow(shadow: ShadowStyle): Shadow | undefined {
  if (!shadow.enabled || shadow.kind === 'none') return undefined
  return new Shadow({
    color: shadow.color,
    blur: shadow.blur,
    offsetX: shadow.offsetX,
    offsetY: shadow.offsetY,
    affectStroke: false,
  })
}

function stateOf(obj: DesignObject, mode: EditorStateMode): ComponentStateStyle {
  return obj.states[mode]
}

/** Keep fill + stroke inside the declared box so export PNGs are not clipped on the far edges. */
function innerBox(obj: DesignObject) {
  const stroke = Math.max(0, obj.borderWidth)
  const inset = stroke / 2 + 1
  const width = Math.max(1, obj.width - inset * 2)
  const height = Math.max(1, obj.height - inset * 2)
  return {
    left: inset,
    top: inset,
    width,
    height,
    radius: Math.min(obj.radius, width / 2, height / 2),
  }
}

function svgAtSize(svg: string, size: number): string {
  const sized = /\swidth="/.test(svg)
    ? svg.replace(/\swidth="[^"]*"/, ` width="${size}"`).replace(/\sheight="[^"]*"/, ` height="${size}"`)
    : svg.replace(/<svg\b/, `<svg width="${size}" height="${size}"`)
  return sized
}

function paint<T extends FabricObject>(target: T): T {
  target.objectCaching = false
  return target
}

function isGlass(obj: DesignObject) {
  return obj.surface === 'glass'
}

function glassGradient(tint: string, mode: EditorStateMode) {
  const bottom = mode === 'pressed' ? 0.46 : mode === 'disabled' ? 0.14 : 0.3
  const frost = mode === 'pressed' ? 0.1 : 0.22
  return new Gradient({
    type: 'linear',
    gradientUnits: 'percentage',
    coords: { x1: 0, y1: 0, x2: 0, y2: 1 },
    colorStops: [
      { offset: 0, color: `rgba(255,255,255,${frost})` },
      { offset: 0.42, color: 'rgba(255,255,255,0.06)' },
      { offset: 0.72, color: toRgba(tint, 0.05) },
      { offset: 1, color: toRgba(tint, bottom) },
    ],
  })
}

function glassSheen() {
  return new Gradient({
    type: 'radial',
    gradientUnits: 'percentage',
    coords: { x1: 0.32, y1: 0.12, x2: 0.32, y2: 0.12, r1: 0, r2: 0.9 },
    colorStops: [
      { offset: 0, color: 'rgba(255,255,255,0.28)' },
      { offset: 0.4, color: 'rgba(255,255,255,0.07)' },
      { offset: 1, color: 'rgba(255,255,255,0)' },
    ],
  })
}

async function iconImage(
  obj: DesignObject,
  color: string,
  rasterScale: number,
): Promise<FabricImage | null> {
  if (!obj.icon || obj.iconPosition === 'none') return null
  const px = Math.max(128, Math.round(obj.iconSize * rasterScale))
  const svg = svgAtSize(obj.icon.svg ?? (await loadIconSvg(obj.icon.name, color, px)), px)
  const img = await FabricImage.fromURL(svgToDataUrl(svg))
  img.set({
    originX: 'center',
    originY: 'center',
    selectable: false,
    evented: false,
    objectCaching: false,
    opacity: obj.iconOpacity,
    angle: obj.iconRotation,
  })
  const scale = obj.iconSize / Math.max(img.width || obj.iconSize, 1)
  img.scale(scale)
  return img
}

export async function buildFabricObject(
  obj: DesignObject,
  mode: EditorStateMode,
  rasterScale = 2,
): Promise<Group> {
  await loadGoogleFont(obj.fontFamily)
  const style = stateOf(obj, mode)
  const children: FabricObject[] = []

  const box = innerBox(obj)
  const glass = isGlass(obj)
  const fill = glass
    ? glassGradient(style.background === 'transparent' ? '#FFFFFF' : style.background, mode)
    : style.background === 'transparent' || obj.type === 'label' || obj.type === 'text-button'
      ? 'rgba(0,0,0,0)'
      : style.background

  if (obj.type === 'led') {
    const led = new Circle({
      left: obj.width / 2,
      top: obj.height / 2,
      radius: Math.max(1, Math.min(obj.width, obj.height) / 2 - 1),
      originX: 'center',
      originY: 'center',
      fill: obj.statusTone === 'ok' ? '#3D8B5F' : obj.statusTone === 'warn' ? '#C48A1A' : obj.statusTone === 'error' ? '#C44B38' : style.background,
      shadow: fabricShadow(style.shadow),
    })
    children.push(paint(led))
  } else if (obj.type === 'slider' || obj.type === 'progress') {
    const track = new Rect({
      left: 0,
      top: obj.height / 2 - 4,
      width: obj.width,
      height: 8,
      rx: 4,
      ry: 4,
      fill: obj.trackColor,
      originX: 'left',
      originY: 'top',
    })
    const ratio = (obj.value - obj.min) / Math.max(1, obj.max - obj.min)
    const fillW = Math.max(8, obj.width * ratio)
    const bar = new Rect({
      left: 0,
      top: obj.height / 2 - 4,
      width: fillW,
      height: 8,
      rx: 4,
      ry: 4,
      fill: style.background === 'transparent' ? obj.thumbColor : style.background,
      originX: 'left',
      originY: 'top',
    })
    children.push(paint(track), paint(bar))
    if (obj.type === 'slider') {
      children.push(
        paint(new Circle({
          left: fillW,
          top: obj.height / 2,
          radius: Math.max(8, obj.height / 2 - 2),
          originX: 'center',
          originY: 'center',
          fill: obj.thumbColor,
          shadow: fabricShadow(style.shadow),
        })),
      )
    }
  } else if (obj.type === 'divider') {
    children.push(
      paint(new Rect({
        left: box.left,
        top: box.top,
        width: box.width,
        height: Math.max(1, box.height),
        fill: style.borderColor || style.background,
        rx: box.radius,
        ry: box.radius,
      })),
    )
  } else if (obj.type === 'image' && obj.src) {
    try {
      const img = await FabricImage.fromURL(obj.src)
      img.set({
        left: 0,
        top: 0,
        originX: 'left',
        originY: 'top',
        opacity: obj.imageOpacity,
        selectable: false,
        evented: false,
        objectCaching: false,
      })
      img.scaleToWidth(obj.width)
      if ((img.getScaledHeight?.() ?? img.height ?? 0) > obj.height) img.scaleToHeight(obj.height)
      children.push(img)
    } catch {
      children.push(
        paint(new Rect({
          left: box.left,
          top: box.top,
          width: box.width,
          height: box.height,
          fill: '#DDD6CC',
          rx: box.radius,
          ry: box.radius,
        })),
      )
    }
  } else {
    const rect = new Rect({
      left: box.left,
      top: box.top,
      width: box.width,
      height: box.height,
      rx: box.radius,
      ry: box.radius,
      fill,
      stroke: obj.borderWidth > 0 ? style.borderColor : undefined,
      strokeWidth: obj.borderWidth,
      originX: 'left',
      originY: 'top',
      shadow: fabricShadow(style.shadow),
      strokeUniform: true,
      objectCaching: false,
    })
    children.push(rect)
    if (glass) {
      children.push(
        paint(
          new Rect({
            left: box.left,
            top: box.top,
            width: box.width,
            height: box.height,
            rx: box.radius,
            ry: box.radius,
            fill: glassSheen(),
            originX: 'left',
            originY: 'top',
            selectable: false,
            evented: false,
            objectCaching: false,
          }),
        ),
      )
    }
  }

  const icon = await iconImage(obj, style.iconColor, rasterScale)
  const iconOutline =
    icon && (obj.innerBorderWidth ?? 0) > 0 ? await iconImage(obj, obj.innerBorderColor || '#FFFFFF', rasterScale) : null
  const showText = obj.iconPosition !== 'only' && obj.type !== 'divider' && obj.type !== 'led' && obj.type !== 'slider' && obj.type !== 'progress' && obj.type !== 'image'

  if (icon) {
    const place = (target: FabricImage) => {
      if (obj.iconPosition === 'only') target.set({ left: obj.width / 2, top: obj.height / 2 })
      else if (obj.iconPosition === 'left') target.set({ left: obj.padding + obj.iconSize / 2, top: obj.height / 2 })
      else if (obj.iconPosition === 'right') target.set({ left: obj.width - obj.padding - obj.iconSize / 2, top: obj.height / 2 })
      else target.set({ left: obj.width / 2, top: obj.padding + obj.iconSize / 2 })
    }
    if (iconOutline) {
      const grow = 1 + (Math.max(0, obj.innerBorderWidth) * 2) / Math.max(obj.iconSize, 1)
      iconOutline.scaleX = (icon.scaleX ?? 1) * grow
      iconOutline.scaleY = (icon.scaleY ?? 1) * grow
      place(iconOutline)
      children.push(iconOutline)
    }
    place(icon)
    children.push(icon)
  }

  if (showText) {
    let textLeft = obj.width / 2
    let textTop = obj.height / 2
    if (obj.icon && obj.iconPosition === 'left') textLeft = obj.width / 2 + obj.iconSize / 3
    if (obj.icon && obj.iconPosition === 'right') textLeft = obj.width / 2 - obj.iconSize / 3
    if (obj.icon && obj.iconPosition === 'top') textTop = obj.height / 2 + obj.iconSize / 3
    if (obj.textAlign === 'left') {
      textLeft = obj.padding + (obj.icon && obj.iconPosition === 'left' ? obj.iconSize + 8 : 0)
    }
    const label = obj.type === 'value' || obj.type === 'counter' ? String(obj.value || obj.label) : obj.label
    const inner = Math.max(0, obj.innerBorderWidth ?? 0)
    const text = new FabricText(label, {
      left: textLeft,
      top: textTop,
      originX: obj.textAlign === 'left' ? 'left' : obj.textAlign === 'right' ? 'right' : 'center',
      originY: 'center',
      fontSize: obj.fontSize,
      fontFamily: obj.fontFamily,
      fontWeight: String(obj.fontWeight),
      fill: style.textColor,
      stroke: inner > 0 ? obj.innerBorderColor || '#FFFFFF' : undefined,
      strokeWidth: inner,
      paintFirst: 'stroke',
      strokeLineJoin: 'round',
      charSpacing: obj.letterSpacing * 10,
      selectable: false,
      evented: false,
      objectCaching: false,
    })
    children.push(text)
    if (obj.subtitle) {
      children.push(
        paint(new FabricText(obj.subtitle, {
          left: textLeft,
          top: textTop + obj.fontSize * 0.85,
          originX: text.originX,
          originY: 'center',
          fontSize: Math.max(10, obj.fontSize - 4),
          fontFamily: obj.fontFamily,
          fill: style.textColor,
          stroke: inner > 0 ? obj.innerBorderColor || '#FFFFFF' : undefined,
          strokeWidth: inner > 0 ? Math.max(1, inner - 0.5) : 0,
          paintFirst: 'stroke',
          strokeLineJoin: 'round',
          opacity: 0.7,
          selectable: false,
          evented: false,
          objectCaching: false,
        })),
      )
    }
  }

  const group = new Group(children, {
    left: obj.x,
    top: obj.y,
    angle: obj.rotation,
    opacity: style.opacity,
    selectable: !obj.locked,
    evented: !obj.locked,
    visible: !obj.hidden,
    originX: 'left',
    originY: 'top',
    objectCaching: false,
    lockScalingFlip: true,
  })
  group.set({ otId: obj.id })
  ;(group as unknown as FabricObject & { otId: string }).otId = obj.id
  return group
}
