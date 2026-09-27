'use client'

import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export function CustomizeCard({
  title,
  icon: Icon,
  description,
  children,
}: {
  title: string
  icon: LucideIcon
  description?: string
  children: React.ReactNode
}) {
  return (
    <section className="border-border bg-card rounded-2xl border p-5 shadow-xs">
      <header className="mb-4">
        <div className="text-foreground flex items-center gap-2.5 text-sm font-semibold">
          <span className="bg-muted text-muted-foreground flex size-7 items-center justify-center rounded-lg">
            <Icon className="size-4" />
          </span>
          {title}
        </div>
        {description && (
          <p className="text-muted-foreground mt-1.5 text-xs leading-relaxed">{description}</p>
        )}
      </header>
      <div className="space-y-4">{children}</div>
    </section>
  )
}

export interface CustomizeGroup {
  id: string
  label: string
  icon: LucideIcon
}

export default function CustomizeTabLayout({
  groups,
  active,
  onSelect,
  children,
}: {
  groups?: CustomizeGroup[]
  active?: string
  onSelect?: (id: string) => void
  children: React.ReactNode
}) {
  if (!groups || !onSelect) {
    return <div className="space-y-4 p-4 pb-8">{children}</div>
  }
  return (
    <div className="flex min-h-0 flex-col">
      <div
        role="tablist"
        aria-label="Customization groups"
        className="border-border/60 bg-background/80 sticky top-0 z-10 flex gap-1.5 overflow-x-auto border-b px-4 py-3 backdrop-blur"
      >
        {groups.map((group) => {
          const isActive = group.id === active
          return (
            <button
              key={group.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelect(group.id)}
              className={cn(
                'flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors',
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              <group.icon className="size-3.5" />
              {group.label}
            </button>
          )
        })}
      </div>
      <div className="space-y-4 p-4 pb-8">{children}</div>
    </div>
  )
}
