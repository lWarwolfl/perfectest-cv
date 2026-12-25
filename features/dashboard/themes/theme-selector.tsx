'use client'

import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { Check } from 'lucide-react'
import {
  DASHBOARD_THEMES,
  DEFAULT_THEME,
  THEME_STORAGE_KEY,
  isThemeId,
  type ThemeId,
} from '@/features/dashboard/themes/themes'
import { cn } from '@/lib/utils'
import '@/features/dashboard/themes/bento.css'
import '@/features/dashboard/themes/console.css'
import '@/features/dashboard/themes/ledger.css'

type DashboardThemeContextValue = {
  theme: ThemeId
  select: (theme: ThemeId) => void
}

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => unknown
}

export const DashboardThemeContext = createContext<DashboardThemeContextValue | null>(null)

function applyAttribute(theme: ThemeId) {
  const root = document.documentElement
  if (theme === 'current') delete root.dataset.ui
  else root.dataset.ui = theme
}

export function DashboardThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemeId>(DEFAULT_THEME)

  useEffect(() => {
    let stored: string | null = null
    try {
      stored = window.localStorage.getItem(THEME_STORAGE_KEY)
    } catch {
      stored = null
    }
    if (isThemeId(stored)) {
      applyAttribute(stored)
      setTheme(stored)
    }
    return () => {
      delete document.documentElement.dataset.ui
    }
  }, [])

  const select = useCallback(
    (next: ThemeId) => {
      if (next === theme) return
      const fadeFallback = () => {
        const root = document.documentElement
        root.classList.remove('ui-theme-fade')
        void root.offsetWidth
        root.classList.add('ui-theme-fade')
        window.setTimeout(() => root.classList.remove('ui-theme-fade'), 420)
      }
      const commit = () => {
        applyAttribute(next)
        flushSync(() => setTheme(next))
        try {
          window.localStorage.setItem(THEME_STORAGE_KEY, next)
        } catch {
          return
        }
      }
      const doc = document as ViewTransitionDocument
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (reduced || typeof doc.startViewTransition !== 'function') {
        commit()
        if (!reduced) fadeFallback()
        return
      }
      doc.startViewTransition(commit)
    },
    [theme]
  )

  return (
    <DashboardThemeContext.Provider value={{ theme, select }}>
      {children}
    </DashboardThemeContext.Provider>
  )
}

function useDashboardTheme() {
  const context = useContext(DashboardThemeContext)
  if (!context) throw new Error('ThemeSelector must be rendered inside DashboardThemeProvider')
  return context
}

export function ThemeSelector({ className }: { className?: string }) {
  const { theme, select } = useDashboardTheme()

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    const buttons = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>('[data-dashboard-theme]')
    )
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement)
    if (index < 0) return
    event.preventDefault()
    const nextIndex = (index + (event.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length
    buttons[nextIndex].focus()
    select(DASHBOARD_THEMES[nextIndex].id)
  }

  return (
    <section
      aria-labelledby="dashboard-theme-heading"
      className={cn('bg-card text-card-foreground rounded-2xl border p-4', className)}
    >
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 id="dashboard-theme-heading" className="text-sm font-semibold">
          Theme
        </h2>
        <p className="text-muted-foreground text-xs">Applies to your whole workspace</p>
      </div>
      <div
        role="group"
        aria-label="Dashboard theme"
        onKeyDown={onKeyDown}
        className="grid grid-cols-2 gap-2 sm:grid-cols-4"
      >
        {DASHBOARD_THEMES.map((item) => {
          const active = item.id === theme
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              data-dashboard-theme={item.id}
              onClick={() => select(item.id)}
              className={cn(
                'flex min-h-11 items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-sm font-semibold transition-colors',
                'focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none',
                active
                  ? 'border-primary bg-primary/10 text-foreground'
                  : 'border-border text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              {item.name}
              {active ? <Check className="text-primary size-4 shrink-0" /> : null}
            </button>
          )
        })}
      </div>
    </section>
  )
}
