import type { CSSProperties } from 'react'
import type { Customization } from './types'

export function headerIconStyle(
  header: Pick<Customization['header'], 'iconStyle' | 'iconFrame' | 'iconFrameStyle'>,
  accent: string,
  text: string,
  useAccent: boolean
): CSSProperties {
  const c = useAccent ? accent : text
  if (header.iconStyle === 'outline' && header.iconFrame && header.iconFrame !== 'none') {
    const radius =
      header.iconFrame === 'circle' ? '9999px' : header.iconFrame === 'square' ? '2px' : '7px'
    return header.iconFrameStyle === 'outline'
      ? { border: `1px solid ${c}`, color: c, borderRadius: radius, padding: '4px' }
      : { background: c, color: '#ffffff', borderRadius: radius, padding: '3px' }
  }
  switch (header.iconStyle) {
    case 'filled-circle':
      return { background: c, color: '#ffffff', borderRadius: '9999px', padding: '3px' }
    case 'soft-badge':
      return {
        background: `color-mix(in srgb, ${c} 15%, transparent)`,
        color: c,
        borderRadius: '6px',
        padding: '3px',
      }
    default:
      return { color: c }
  }
}
