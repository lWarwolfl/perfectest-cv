import { DEFAULT_CUSTOMIZATION } from './defaults'
import { FONTS } from './fonts'
import type { Customization } from './types'

const base = DEFAULT_CUSTOMIZATION

export function accentColors(accent: string, secondary?: string): Customization['colors'] {
  return {
    ...base.colors,
    mode: 'basic',
    basic: {
      ...base.colors.basic,
      selected: 'single',
      single: accent,
      singleCustom: accent,
      secondary,
    },
  }
}

function fontOf(family: string): Customization['font'] {
  const group = FONTS.find((f) => f.value === family)?.group
  const selected = group === 'Serif' ? 'serif' : group === 'Monospace' ? 'mono' : 'sans'
  return { ...base.font, fontFamily: family, selected: selected as Customization['font']['selected'] }
}

interface PresetInput {
  accent: string
  family?: string
  frame?: Customization['border']['selectedStyle']
  heading?: Partial<Customization['heading']>
  header?: Partial<Customization['header']>
  spacing?: Partial<Customization['spacing']>
  layout?: Partial<Customization['layout']>
  workDisplay?: Partial<Customization['workDisplay']>
  links?: Partial<Customization['links']>
}

function preset(input: PresetInput): Partial<Customization> {
  return {
    font: fontOf(input.family || base.font.fontFamily),
    colors: accentColors(input.accent),
    border: { ...base.border, selectedStyle: input.frame || 'none' },
    heading: { ...base.heading, icons: 'none', ...input.heading },
    header: { ...base.header, ...input.header },
    spacing: { ...base.spacing, ...input.spacing },
    layout: { ...base.layout, ...input.layout },
    workDisplay: { ...base.workDisplay, ...input.workDisplay },
    links: { ...base.links, ...input.links },
  }
}

export interface StylePreset {
  id: string
  name: string
  hint: string
  swatch: string
  patch: Partial<Customization>
}

export const STYLE_PRESETS: StylePreset[] = [
  {
    id: 'ink',
    name: 'Ink',
    hint: 'Neutral and dense',
    swatch: '#1e293b',
    patch: preset({
      accent: '#1e293b',
      family: 'Inter',
      heading: { style: 'line', icons: 'outline', capitalization: 'uppercase' },
      header: { detailsSeparator: 'bar', iconFrame: 'none' },
      spacing: { fontSize: '2.5', lineHeight: '3', spacingFactor: '3', entryGap: '3' },
    }),
  },
  {
    id: 'indigo',
    name: 'Indigo',
    hint: 'Boxed headings',
    swatch: '#4f46e5',
    patch: preset({
      accent: '#4f46e5',
      family: 'Plus Jakarta Sans',
      heading: { style: 'box', icons: 'filled' },
      header: { detailsSeparator: 'icon', iconFrame: 'circle', iconFrameStyle: 'filled' },
      layout: { selected: 'two', two: { ...base.layout.two, leftWidth: 62, divider: true } },
      spacing: { fontSize: '2.5', lineHeight: '3', spacingFactor: '3' },
    }),
  },
  {
    id: 'editorial',
    name: 'Editorial',
    hint: 'Serif with rules',
    swatch: '#9a3412',
    patch: preset({
      accent: '#9a3412',
      family: 'Lora',
      heading: { style: 'topBottomLine', icons: 'none', capitalization: 'capitalize' },
      header: { nameStyle: 'regular', jobTitlePosition: 'sameLine', detailsSeparator: 'bar' },
      spacing: { fontSize: '3', lineHeight: '3.5', spacingFactor: '4' },
    }),
  },
  {
    id: 'minimal',
    name: 'Minimal',
    hint: 'Plain, no rules',
    swatch: '#111827',
    patch: preset({
      accent: '#111827',
      family: 'Work Sans',
      heading: { style: 'plain', icons: 'none', capitalization: 'capitalize' },
      header: { detailsSeparator: 'bullet', nameStyle: 'bold' },
      spacing: { fontSize: '2.5', lineHeight: '3', spacingFactor: '3', headingGap: '2' },
    }),
  },
  {
    id: 'emerald',
    name: 'Emerald',
    hint: 'Thin rules, airy',
    swatch: '#047857',
    patch: preset({
      accent: '#047857',
      family: 'DM Sans',
      heading: { style: 'thinLine', icons: 'outline' },
      header: { detailsSeparator: 'icon', iconFrame: 'rounded', iconFrameStyle: 'outline' },
      spacing: { fontSize: '2.5', lineHeight: '3.5', spacingFactor: '4', entryGap: '4' },
    }),
  },
  {
    id: 'teal-sidebar',
    name: 'Sidebar',
    hint: 'Two columns, side bars',
    swatch: '#0f766e',
    patch: preset({
      accent: '#0f766e',
      family: 'Source Sans 3',
      heading: { style: 'sideBar', icons: 'none' },
      header: { detailsSeparator: 'bar' },
      layout: { selected: 'two', two: { ...base.layout.two, leftWidth: 64, divider: true } },
      spacing: { fontSize: '2', lineHeight: '2.5', spacingFactor: '2', entryGap: '3' },
    }),
  },
  {
    id: 'violet-frame',
    name: 'Framed',
    hint: 'Colored page frame',
    swatch: '#7c3aed',
    patch: preset({
      accent: '#7c3aed',
      family: 'Rubik',
      frame: 'filled',
      heading: { style: 'boxedOutline', icons: 'none' },
      header: { detailsSeparator: 'icon', iconFrame: 'square', iconFrameStyle: 'filled' },
      spacing: { fontSize: '2.5', lineHeight: '3', spacingFactor: '3' },
    }),
  },
  {
    id: 'executive',
    name: 'Executive',
    hint: 'Serif, full width dates',
    swatch: '#0c4a6e',
    patch: preset({
      accent: '#0c4a6e',
      family: 'Source Serif 4',
      heading: { style: 'doubleLine', icons: 'none', capitalization: 'capitalize' },
      header: { detailsSeparator: 'bar', iconFrame: 'none' },
      spacing: { fontSize: '3', lineHeight: '3', spacingFactor: '3.5' },
    }),
  },
  {
    id: 'graphite-ledger',
    name: 'Ledger',
    hint: 'Dates stacked left',
    swatch: '#334155',
    patch: preset({
      accent: '#334155',
      family: 'IBM Plex Mono',
      heading: { style: 'dottedLine', icons: 'none' },
      header: { detailsSeparator: 'bar' },
      spacing: { fontSize: '2', lineHeight: '2.5', spacingFactor: '2.5', entryGap: '3' },
    }),
  },
  {
    id: 'crimson-frame',
    name: 'Ruby',
    hint: 'Line frame, bold headings',
    swatch: '#b91c1c',
    patch: preset({
      accent: '#b91c1c',
      family: 'Merriweather',
      frame: 'line',
      heading: { style: 'thickShortUnderline', icons: 'filled' },
      header: { detailsSeparator: 'bar' },
      spacing: { fontSize: '2.5', lineHeight: '3', spacingFactor: '3' },
    }),
  },
]

export const ACCENT_PALETTES: { name: string; accent: string }[] = [
  { name: 'Ink', accent: '#1e293b' },
  { name: 'Slate', accent: '#475569' },
  { name: 'Navy', accent: '#1e3a8a' },
  { name: 'Indigo', accent: '#4f46e5' },
  { name: 'Violet', accent: '#7c3aed' },
  { name: 'Plum', accent: '#86198f' },
  { name: 'Ruby', accent: '#b91c1c' },
  { name: 'Rust', accent: '#9a3412' },
  { name: 'Amber', accent: '#b45309' },
  { name: 'Olive', accent: '#4d7c0f' },
  { name: 'Forest', accent: '#15803d' },
  { name: 'Teal', accent: '#0f766e' },
  { name: 'Cyan', accent: '#0e7490' },
  { name: 'Cobalt', accent: '#1d4ed8' },
]
