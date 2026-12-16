import type { CSSProperties } from 'react'
import type { Customization } from './types'

export function documentPageFrame(
  border: Customization['border'],
  colors: { accent: string; bg: string }
): { inset: number; style: CSSProperties } {
  if (border.selectedStyle === 'none') return { inset: 0, style: {} }
  const filled = border.selectedStyle === 'filled'
  const size = border.width[filled ? 'filled' : 'line']
  const inset = filled
    ? size === 's'
      ? 6
      : size === 'l'
        ? 18
        : 12
    : size === 's'
      ? 1
      : size === 'l'
        ? 3
        : 2
  return {
    inset,
    style: {
      border: `${inset}px solid ${filled ? `color-mix(in srgb, ${colors.accent} 12%, ${colors.bg})` : colors.accent}`,
      boxShadow: filled
        ? `inset 0 0 0 1px color-mix(in srgb, ${colors.accent} 30%, transparent)`
        : undefined,
    },
  }
}
