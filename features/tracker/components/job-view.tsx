'use client'

import type { ReactNode } from 'react'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import type { TTrackerCard } from '@/drizzle/schema'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { ExternalLink } from 'lucide-react'
import { formatApplied } from '@/features/tracker/components/format-applied'
import { SectionLabel } from '@/features/tracker/components/section-label'

type Todo = { id: string; todo: string; done: boolean }

function JobFact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2">
      <dt className="text-muted-foreground shrink-0 text-xs">{label}</dt>
      <dd className="min-w-0 text-right text-sm">{children}</dd>
    </div>
  )
}

export function JobView({
  card,
  column,
  resumeTitle,
  letterTitle,
  open,
  onOpenChange,
  onEdit,
  onDelete,
}: {
  card: TTrackerCard | null
  column?: { name: string; color?: string }
  resumeTitle: string | null
  letterTitle: string | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onEdit: () => void
  onDelete: () => void
}) {
  const tags = ((card?.tags as string[]) || []).filter(Boolean)
  const todos = ((card?.todos as Todo[]) || []).filter((todo) => todo.todo.trim())
  const updates = card?.statusUpdates || []
  const files = (card?.files || []).filter((file) => file.name)
  const applied = formatApplied(card?.dateApplied)
  const removed = 'Removed'

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full gap-0 p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-md">
        {card && (
          <>
            <SheetHeader className="border-border border-b pr-12">
              <SheetTitle className="text-left text-base leading-snug font-semibold">
                {card.jobTitle || 'Untitled role'}
              </SheetTitle>
              <SheetDescription className="text-left">
                {card.company || 'No company'}
              </SheetDescription>
            </SheetHeader>
            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
              <dl className="divide-border/60 divide-y">
                <JobFact label="Stage">
                  <span className="inline-flex items-center justify-end gap-1.5">
                    <span
                      aria-hidden
                      className={cn(
                        'size-2 shrink-0 rounded-full',
                        !column?.color && 'bg-muted-foreground'
                      )}
                      style={column?.color ? { backgroundColor: column.color } : undefined}
                    />
                    {column?.name || 'Unassigned'}
                  </span>
                </JobFact>
                {card.location && <JobFact label="Location">{card.location}</JobFact>}
                {card.salary && <JobFact label="Salary">{card.salary}</JobFact>}
                {applied && <JobFact label="Applied">{applied}</JobFact>}
                {card.link && (
                  <JobFact label="Listing">
                    <a
                      href={card.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary inline-flex items-center gap-1 underline-offset-2 hover:underline"
                    >
                      Open
                      <ExternalLink className="size-3.5" />
                    </a>
                  </JobFact>
                )}
              </dl>

              {tags.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1">
                  {tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-[10px]">
                      {tag}
                    </Badge>
                  ))}
                </div>
              )}

              <div className="mt-5 space-y-2">
                <SectionLabel>What I sent</SectionLabel>
                <dl className="divide-border/60 divide-y">
                  <JobFact label="Resume">
                    {card.resumeVersionId && resumeTitle ? (
                      <Link href={`/resumes/${card.resumeVersionId}`} className="hover:underline">
                        {resumeTitle}
                      </Link>
                    ) : card.resumeVersionId ? (
                      <span className="text-muted-foreground">{removed}</span>
                    ) : (
                      <span className="text-muted-foreground">None</span>
                    )}
                  </JobFact>
                  <JobFact label="Cover letter">
                    {card.coverLetterVersionId && letterTitle ? (
                      <Link href={`/letters/${card.coverLetterVersionId}`} className="hover:underline">
                        {letterTitle}
                      </Link>
                    ) : card.coverLetterVersionId ? (
                      <span className="text-muted-foreground">{removed}</span>
                    ) : (
                      <span className="text-muted-foreground">None</span>
                    )}
                  </JobFact>
                </dl>
              </div>

              {card.jobDescription.trim() && (
                <div className="mt-5 space-y-2">
                  <SectionLabel>Job description</SectionLabel>
                  <p className="text-sm whitespace-pre-wrap">{card.jobDescription}</p>
                </div>
              )}

              {card.notes.trim() && (
                <div className="mt-5 space-y-2">
                  <SectionLabel>Notes</SectionLabel>
                  <p className="text-sm whitespace-pre-wrap">{card.notes}</p>
                </div>
              )}

              {todos.length > 0 && (
                <div className="mt-5 space-y-2">
                  <SectionLabel>To-dos</SectionLabel>
                  <ul className="space-y-1.5">
                    {todos.map((todo) => (
                      <li
                        key={todo.id}
                        className={cn('text-sm', todo.done && 'text-muted-foreground line-through')}
                      >
                        {todo.todo}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {files.length > 0 && (
                <div className="mt-5 space-y-2">
                  <SectionLabel>Files</SectionLabel>
                  <ul className="space-y-1.5">
                    {files.map((file) => (
                      <li key={file.id} className="text-sm">
                        {file.url ? (
                          <a
                            href={file.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:underline"
                          >
                            {file.name}
                          </a>
                        ) : (
                          file.name
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {updates.length > 0 && (
                <div className="mt-5 space-y-2">
                  <SectionLabel>Stage history</SectionLabel>
                  <ul className="space-y-1.5">
                    {updates.map((update) => (
                      <li key={update.id} className="flex items-baseline justify-between gap-4 text-sm">
                        <span>{update.toColumnName}</span>
                        <span className="text-muted-foreground text-xs">
                          {formatApplied(update.changedAt)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            <SheetFooter className="border-border flex-row justify-end border-t">
              <Button variant="outline" onClick={onDelete}>
                Delete
              </Button>
              <Button onClick={onEdit}>Edit</Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
