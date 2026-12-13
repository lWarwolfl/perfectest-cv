'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { FilePlus2, Search, LayoutTemplate, Check } from 'lucide-react'
import { RESUME_TEMPLATES } from '@/features/resume/templates'
import { useCreateResumeFromTemplate } from '@/features/resume/hooks/resume.hooks'
import { ResumeRenderer } from '@/features/resume/components/resume-renderer'
import { PreviewFrame } from '@/components/common/preview-frame'
import { PageHeader } from '@/components/common/page-header'
import { EmptyState } from '@/components/common/empty-state'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/utils'

const ALL_TAGS = [...new Set(RESUME_TEMPLATES.flatMap((t) => t.tags))].sort()

export default function TemplatesPage() {
  const router = useRouter()
  const create = useCreateResumeFromTemplate()
  const pendingId = create.isPending ? ((create.variables as string | undefined) ?? null) : null
  const [tag, setTag] = useState<string | null>(null)
  const [query, setQuery] = useState('')

  const q = query.trim().toLowerCase()
  const templates = RESUME_TEMPLATES.filter((t) => {
    if (tag && !t.tags.includes(tag)) return false
    if (!q) return true
    return [t.name, t.description, ...t.tags].join(' ').toLowerCase().includes(q)
  })

  const createFrom = (id: string) =>
    create.mutate(id, {
      onSuccess: (resume) => router.push(`/resumes/${resume.id}?first=1`),
    })

  return (
    <div className="space-y-6">
      <PageHeader
        title="Resume templates"
        description="Start from a professionally designed one-page resume. Your copy comes prefilled with placeholder content you can replace."
      >
        <div className="relative w-full sm:w-64">
          <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search templates..."
            aria-label="Search templates"
            className="pl-9"
          />
        </div>
      </PageHeader>

      <div className="flex flex-wrap items-center gap-2">
        <FilterChip active={tag === null} onClick={() => setTag(null)}>
          All
          <span className="text-muted-foreground tabular-nums">{RESUME_TEMPLATES.length}</span>
        </FilterChip>
        {ALL_TAGS.map((t) => (
          <FilterChip key={t} active={tag === t} onClick={() => setTag(t)}>
            {t}
            <span className="text-muted-foreground tabular-nums">
              {RESUME_TEMPLATES.filter((x) => x.tags.includes(t)).length}
            </span>
          </FilterChip>
        ))}
      </div>

      {templates.length === 0 ? (
        <EmptyState
          icon={LayoutTemplate}
          title="No templates match those filters"
          description="Clear the search or pick a different style tag to see more templates."
        >
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setQuery('')
              setTag(null)
            }}
          >
            Reset filters
          </Button>
        </EmptyState>
      ) : (
        <div className="grid gap-x-5 gap-y-7 sm:grid-cols-2 xl:grid-cols-3">
          {templates.map((t) => (
            <article key={t.id} className="group flex flex-col">
              <div className="relative">
                <div
                  className="pointer-events-none rounded-xl transition-transform duration-200 ease-smooth group-hover:-translate-y-1"
                  inert
                >
                  <PreviewFrame pageFormat={t.customization.regional?.pageFormat}>
                    <ResumeRenderer
                      personalDetails={t.personalDetails}
                      sections={templateSections(t)}
                      customization={t.customization}
                    />
                  </PreviewFrame>
                </div>
                <Button
                  size="sm"
                  disabled={create.isPending}
                  onClick={() => createFrom(t.id)}
                  aria-label={`Create a resume from the ${t.name} template`}
                  className="absolute bottom-3 left-1/2 -translate-x-1/2 opacity-0 shadow-pop transition-opacity duration-200 group-hover:opacity-100 focus-visible:opacity-100"
                >
                  {pendingId === t.id ? (
                    <Spinner className="size-4" />
                  ) : (
                    <FilePlus2 className="size-4" />
                  )}
                  Use template
                </Button>
              </div>
              <div className="mt-3 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{t.name}</p>
                  <p className="text-muted-foreground mt-0.5 line-clamp-2 text-xs text-pretty">
                    {t.description}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {t.tags.map((tg) => (
                      <Badge key={tg} variant="secondary" className="text-[10px]">
                        {tg}
                      </Badge>
                    ))}
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={create.isPending}
                  onClick={() => createFrom(t.id)}
                  className="shrink-0"
                  aria-label={`Create a resume from the ${t.name} template`}
                >
                  {pendingId === t.id ? (
                    <Spinner className="size-4" />
                  ) : (
                    <FilePlus2 className="size-4" />
                  )}
                  Use
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'focus-visible:ring-ring/40 inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[0.8rem] font-medium capitalize transition-colors focus-visible:ring-3 focus-visible:outline-none',
        active
          ? 'border-primary bg-primary/10 text-primary'
          : 'border-border text-muted-foreground hover:bg-muted hover:text-foreground'
      )}
    >
      {active && <Check className="size-3.5" />}
      {children}
    </button>
  )
}

function templateSections(t: (typeof RESUME_TEMPLATES)[number]) {
  return t.sections.map((s, i) => ({
    id: `tpl-${t.id}-${i}`,
    resumeId: 'template',
    createdAt: new Date(),
    updatedAt: new Date(),
    order: i,
    sectionType: s.sectionType,
    displayName: s.displayName,
    iconKey: s.iconKey,
    hidden: false,
    entries: s.entries.map((e, j) => ({
      id: `tpl-${t.id}-${i}-${j}`,
      sectionId: `tpl-${t.id}-${i}`,
      createdAt: new Date(),
      updatedAt: new Date(),
      order: j,
      hidden: false,
      data: e,
    })),
  }))
}
