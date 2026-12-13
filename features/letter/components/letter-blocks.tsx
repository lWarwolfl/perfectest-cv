'use client'

import { Check, ChevronRight } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { AlignLeft, Building2, CalendarDays, PenLine, Tag, UserRound } from 'lucide-react'
import { cn } from '@/lib/utils'

export type SectionKey = 'sender' | 'date' | 'recipient' | 'subject' | 'body' | 'signature'

export const SECTION_TITLES: Record<SectionKey, string> = {
  sender: 'Sender details',
  date: 'Date',
  recipient: 'Recipient details',
  subject: 'Subject',
  body: 'Body',
  signature: 'Signature',
}

export const SECTION_ICONS: Record<SectionKey, LucideIcon> = {
  sender: UserRound,
  date: CalendarDays,
  recipient: Building2,
  subject: Tag,
  body: AlignLeft,
  signature: PenLine,
}

export type LetterBlockItem = {
  key: SectionKey
  badge?: string
  preview: string
  done: boolean
}

export function LetterBlocks({
  sections,
  onOpen,
}: {
  sections: LetterBlockItem[]
  onOpen: (key: SectionKey) => void
}) {
  const filled = sections.filter((section) => section.done).length

  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="space-y-4 p-3">
        <div className="space-y-2 px-1">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-sm font-semibold">Letter blocks</p>
            <span className="text-muted-foreground text-xs">
              {filled} of {sections.length} ready
            </span>
          </div>
          <div className="bg-muted h-1 w-full overflow-hidden rounded-full">
            <div
              className="bg-primary h-full rounded-full transition-[width]"
              style={{ width: `${(filled / sections.length) * 100}%` }}
            />
          </div>
        </div>
        <ul className="space-y-2">
          {sections.map((section) => {
            const Icon = SECTION_ICONS[section.key]
            return (
              <li key={section.key}>
                <button
                  type="button"
                  onClick={() => onOpen(section.key)}
                  className="group border-border bg-card hover:border-primary/40 hover:bg-muted/40 flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-2xl border p-3.5 text-left shadow-xs transition-colors"
                >
                  <span className="bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary flex size-9 shrink-0 items-center justify-center rounded-xl transition-colors">
                    <Icon className="size-4" />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="flex items-center gap-2">
                      <span className="text-foreground text-sm font-semibold">
                        {SECTION_TITLES[section.key]}
                      </span>
                      {section.badge && (
                        <span className="bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-[11px] font-medium">
                          {section.badge}
                        </span>
                      )}
                      {section.done ? (
                        <Check className="text-primary ml-auto size-3.5 shrink-0" />
                      ) : null}
                      <span className="sr-only">{section.done ? 'Ready' : 'Not added yet'}</span>
                    </span>
                    <span
                      className={cn(
                        'line-clamp-1 text-xs',
                        section.done ? 'text-muted-foreground' : 'text-muted-foreground/60 italic'
                      )}
                    >
                      {section.preview}
                    </span>
                  </span>
                  <ChevronRight className="text-muted-foreground size-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
