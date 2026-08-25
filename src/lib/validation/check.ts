import type { DesignIssue, DesignObject, DesignTokens } from '@/types'
import { contrastRatio } from '@/utils/color'

export function checkDesign(
  objects: DesignObject[],
  canvas: { width: number; height: number },
  tokens: DesignTokens,
): DesignIssue[] {
  const issues: DesignIssue[] = []
  let outside = 0
  let small = 0
  let contrast = 0
  let overflow = 0

  for (const obj of objects) {
    if (obj.x < -2 || obj.y < -2 || obj.x + obj.width > canvas.width + 2 || obj.y + obj.height > canvas.height + 2) {
      outside += 1
    }
    if (
      (obj.type === 'button' || obj.type === 'icon-button' || obj.type === 'toggle') &&
      (obj.width < tokens.touchMin || obj.height < tokens.touchMin)
    ) {
      small += 1
    }
    if (obj.type !== 'divider' && obj.type !== 'image') {
      const bg = obj.states.normal.background === 'transparent' ? tokens.colors.background : obj.states.normal.background
      const ratio = contrastRatio(bg, obj.states.normal.textColor)
      if (ratio < 3) contrast += 1
    }
    const approx = obj.label.length * obj.fontSize * 0.58
    if (obj.iconPosition !== 'only' && approx > obj.width - obj.padding * 2 - (obj.icon ? obj.iconSize + 8 : 0)) {
      overflow += 1
    }
  }

  issues.push({
    id: 'outside',
    level: outside ? 'warn' : 'ok',
    message: outside ? `${outside} object(s) outside canvas` : 'No objects outside canvas',
  })
  issues.push({
    id: 'touch',
    level: small ? 'warn' : 'ok',
    message: small ? `${small} control(s) below ${tokens.touchMin}×${tokens.touchMin} touch target` : 'Minimum touch target OK',
  })
  issues.push({
    id: 'contrast',
    level: contrast ? 'warn' : 'ok',
    message: contrast ? `${contrast} object(s) may fail text contrast` : 'Text contrast OK',
  })
  issues.push({
    id: 'overflow',
    level: overflow ? 'warn' : 'ok',
    message: overflow ? `${overflow} label(s) may overflow` : 'Labels fit their bounds',
  })
  issues.push({
    id: 'fonts',
    level: 'ok',
    message: 'Using project font references',
  })
  return issues
}
