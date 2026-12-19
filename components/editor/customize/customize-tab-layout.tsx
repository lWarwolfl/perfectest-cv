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
    <section className="border-border/70 bg-card rounded-xl border p-4">
      <header className="border-border/50 mb-4 border-b pb-3">
        <div className="text-foreground flex items-center gap-2.5 text-[13px] font-semibold">
          <Icon className="text-muted-foreground size-4" />
          {title}
        </div>
        {description && (
          <p className="text-muted-foreground mt-1.5 text-xs leading-relaxed">{description}</p>
        )}
      </header>
      <div className="space-y-5">{children}</div>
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
    return <div className="space-y-4 p-5 pb-8">{children}</div>
  }
  return (
    <div className="flex min-h-0 flex-col">
      <div
        role="tablist"
        aria-label="Customization groups"
        className="border-border/60 bg-background sticky top-0 z-10 grid grid-cols-5 gap-1 border-b px-4 py-3"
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
                'focus-visible:ring-ring flex min-w-0 flex-col items-center gap-1.5 rounded-lg border border-transparent px-1 py-2.5 text-[11px] font-medium transition-colors outline-none focus-visible:ring-2',
                isActive
                  ? 'border-border/70 bg-card text-primary shadow-xs'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              <group.icon className="size-3.5" />
              {group.label}
            </button>
          )
        })}
      </div>
      <div className="space-y-4 p-5 pb-8">{children}</div>
    </div>
  )
}
