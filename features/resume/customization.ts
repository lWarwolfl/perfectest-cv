import { DEFAULT_CUSTOMIZATION } from './defaults'
import type { Customization } from './types'

function mergeDefaults(base: unknown, saved: unknown): unknown {
  if (saved === undefined || saved === null) return structuredClone(base)
  if (Array.isArray(base)) return Array.isArray(saved) ? [...saved] : structuredClone(base)
  if (base && typeof base === 'object') {
    const source =
      saved && typeof saved === 'object' && !Array.isArray(saved)
        ? (saved as Record<string, unknown>)
        : {}
    const out = { ...source }
    for (const [key, value] of Object.entries(base)) {
      out[key] = mergeDefaults(value, source[key])
    }
    return out
  }
  return saved
}

export function normalizeCustomization(saved?: Partial<Customization> | null): Customization {
  const result = mergeDefaults(DEFAULT_CUSTOMIZATION, saved) as Customization
  if (result.header.iconStyle !== 'outline') result.header.iconFrame = 'none'
  const savedIconStyle: string = result.header.iconStyle
  if (savedIconStyle === 'primary-accent' || savedIconStyle === 'neutral-gray') {
    result.header.iconStyle = 'outline'
  }
  return result
}

export function sameCustomization(left: unknown, right: unknown): boolean {
  if (Object.is(left, right)) return true
  if (!left || !right || typeof left !== 'object' || typeof right !== 'object') return false
  if (Array.isArray(left) !== Array.isArray(right)) return false
  const a = left as Record<string, unknown>
  const b = right as Record<string, unknown>
  const keys = Object.keys(a)
  return (
    keys.length === Object.keys(b).length &&
    keys.every((key) => Object.hasOwn(b, key) && sameCustomization(a[key], b[key]))
  )
}

export function withAccent(
  colors: Customization['colors'],
  accent: string
): Customization['colors'] {
  return {
    ...colors,
    basic: {
      ...colors.basic,
      single: accent,
      singleCustom: accent,
      multi: { ...colors.basic.multi, accentColor: accent },
    },
    advanced: {
      ...colors.advanced,
      single: accent,
      multi: {
        light: { ...colors.advanced.multi.light, accentColor: accent },
        strong: { ...colors.advanced.multi.strong, accentColor: accent },
      },
    },
  }
}

export function customizationColors(customization: Customization) {
  const { colors } = customization
  const advanced = colors.mode === 'advanced'
  const multiSelected = advanced
    ? colors.advanced.selected === 'multi'
    : colors.basic.selected === 'multi'
  const multi = advanced ? colors.advanced.multi.light : colors.basic.multi
  const accent = multiSelected
    ? multi.accentColor
    : advanced
      ? colors.advanced.single
      : colors.basic.single
  const text = multiSelected ? multi.textColor : '#000000'
  const bg = multiSelected ? multi.backgroundColor : '#ffffff'
  const secondary = colors.basic.secondary || `color-mix(in srgb, ${text} 55%, #888888)`
  return { accent, text, bg, secondary }
}
