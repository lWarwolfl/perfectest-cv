export const DASHBOARD_THEMES = [
  { id: 'current', name: 'Current' },
  { id: 'bento', name: 'Bento' },
  { id: 'console', name: 'Console' },
  { id: 'ledger', name: 'Ledger' },
] as const

export type ThemeId = (typeof DASHBOARD_THEMES)[number]['id']

export const DEFAULT_THEME: ThemeId = 'current'

export const THEME_STORAGE_KEY = 'dashboard-theme'

export function isThemeId(value: string | null): value is ThemeId {
  return DASHBOARD_THEMES.some((theme) => theme.id === value)
}
