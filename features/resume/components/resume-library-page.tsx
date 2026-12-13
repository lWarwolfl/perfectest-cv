'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Copy,
  Search,
  Trash2,
  Download,
  Link2,
  MoreVertical,
  LayoutTemplate,
  Plus,
  FileText,
  Pencil,
} from 'lucide-react'
import {
  useListResumePreviews,
  useCreateResumeFromTemplate,
  useDeleteResume,
  useDuplicateResume,
} from '@/features/resume/hooks/resume.hooks'
import { useShareResume } from '@/features/share/share.hooks'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { TemplatePickerDialog } from '@/features/resume/components/template-picker-dialog'
import { PreviewFrame } from '@/components/common/preview-frame'
import { ConfirmDialog } from '@/components/common/confirm-dialog'
import { DataPagination } from '@/components/common/data-pagination'
import { ShareDialog } from '@/components/common/share-button'
import { PageHeader } from '@/components/common/page-header'
import { EmptyState } from '@/components/common/empty-state'
import { ResumeRenderer } from '@/features/resume/components/resume-renderer'
import { DEFAULT_CUSTOMIZATION, EMPTY_PERSONAL_DETAILS } from '@/features/resume/defaults'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu'
import { usePrintNode } from '@/lib/use-print'
import { formatDistanceToNow } from 'date-fns'

export default function ResumesPage() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search.trim())
      setPage(1)
    }, 300)
    return () => clearTimeout(t)
  }, [search])
  const { data, isLoading } = useListResumePreviews(page, debouncedSearch)
  const resumes = data?.resumes
  const pagination = data?.pagination
  const router = useRouter()
  const create = useCreateResumeFromTemplate()
  const pendingTemplateId = create.isPending
    ? ((create.variables as string | undefined) ?? null)
    : null
  const [pickerOpen, setPickerOpen] = useState(false)
  const del = useDeleteResume()
  const dup = useDuplicateResume()
  const share = useShareResume()
  const { print, job } = usePrintNode()
  const [confirm, setConfirm] = useState<{
    kind: 'delete' | 'duplicate'
    id: string
    title: string
  } | null>(null)
  const [menuId, setMenuId] = useState<string | null>(null)
  const [shareState, setShare] = useState<{ id: string; live: boolean } | null>(null)

  const isEmpty = !isLoading && resumes?.length === 0

  return (
    <div className="space-y-6">
      <PageHeader
        title="Resumes"
        description={
          debouncedSearch
            ? `Results for “${debouncedSearch}”`
            : 'Every resume you have built. Open one to edit its content or design.'
        }
      >
        <div className="relative w-full sm:w-72">
          <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search resumes..."
            aria-label="Search resumes"
            className="pl-9"
          />
        </div>
        <Button
          onClick={() => setPickerOpen(true)}
          disabled={create.isPending}
          aria-label="Create a new resume"
        >
          <Plus className="size-4" />
          New resume
        </Button>
      </PageHeader>

      {isEmpty ? (
        <EmptyState
          icon={debouncedSearch ? Search : FileText}
          title={debouncedSearch ? 'No matching resumes' : 'No resumes yet'}
          description={
            debouncedSearch
              ? 'Try a different search term, or create a resume from one of the templates.'
              : 'Start from a professionally designed template — your copy comes prefilled with sample content you can replace.'
          }
        >
          {debouncedSearch ? (
            <Button variant="outline" size="sm" onClick={() => setSearch('')}>
              Clear search
            </Button>
          ) : (
            <Button size="sm" onClick={() => setPickerOpen(true)}>
              <LayoutTemplate className="size-4" />
              Browse templates
            </Button>
          )}
        </EmptyState>
      ) : (
        <div className="grid gap-x-5 gap-y-7 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="group border-border text-muted-foreground hover:border-primary/50 hover:bg-card focus-visible:ring-ring/40 flex aspect-210/297 flex-col items-center justify-center gap-2.5 rounded-xl border-2 border-dashed transition-colors focus-visible:ring-3 focus-visible:outline-none"
          >
            <span className="bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary flex size-11 items-center justify-center rounded-xl transition-colors">
              <LayoutTemplate className="size-5" />
            </span>
            <span className="text-foreground flex items-center gap-1 text-sm font-medium">
              <Plus className="size-4" />
              New resume
            </span>
            <span className="max-w-[16rem] px-4 text-center text-xs">
              Start from a template with sample content
            </span>
          </button>

          {isLoading
            ? Array.from({ length: 2 }, (_, i) => (
                <div key={i} className={i === 0 ? 'space-y-3' : 'hidden space-y-3 md:block'}>
                  <Skeleton className="aspect-210/297 rounded-xl" />
                  <Skeleton className="h-4 w-40 rounded-md" />
                </div>
              ))
            : resumes?.map((r) => (
                <article key={r.id} className="group relative flex flex-col">
                  <div className="relative">
                    <div
                      className="pointer-events-none rounded-xl transition-transform duration-200 ease-smooth group-hover:-translate-y-1"
                      inert
                    >
                      <PreviewFrame pageFormat={r.doc.customization?.regional?.pageFormat}>
                        <ResumeRenderer
                          personalDetails={r.doc.personalDetails ?? EMPTY_PERSONAL_DETAILS}
                          sections={r.doc.sections}
                          customization={r.doc.customization ?? DEFAULT_CUSTOMIZATION}
                        />
                      </PreviewFrame>
                    </div>
                    <Link
                      href={`/resumes/${r.id}`}
                      aria-label={`Edit ${r.title}`}
                      className="absolute inset-0 z-10 rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
                    />
                    <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                      <span className="bg-foreground/90 text-background flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium shadow-pop backdrop-blur-sm">
                        <Pencil className="size-3.5" />
                        Open editor
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/resumes/${r.id}`}
                          className="truncate text-sm font-medium hover:underline"
                        >
                          {r.title}
                        </Link>
                        {r.webResumeLive && (
                          <Badge variant="secondary" className="shrink-0 text-[10px]">
                            Shared
                          </Badge>
                        )}
                      </div>
                      <p className="text-muted-foreground mt-0.5 truncate text-xs">
                        Updated{' '}
                        {formatDistanceToNow(new Date(r.updatedAt), { addSuffix: true })}
                      </p>
                    </div>
                    <DropdownMenu
                      open={menuId === r.id}
                      onOpenChange={(o) => setMenuId(o ? r.id : null)}
                    >
                      <DropdownMenuTrigger
                        render={
                          <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${r.title}`}>
                            <MoreVertical className="size-4" />
                          </Button>
                        }
                      />
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => setConfirm({ kind: 'duplicate', id: r.id, title: r.title })}
                        >
                          <Copy /> Duplicate
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() =>
                            print(
                              r.id,
                              (r.doc.customization?.fileName || r.title || 'resume').replace(
                                /\.pdf$/i,
                                ''
                              )
                            )
                          }
                        >
                          <Download /> Download
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => {
                            setMenuId(null)
                            setShare({ id: r.id, live: r.webResumeLive })
                          }}
                        >
                          <Link2 /> Share
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          variant="destructive"
                          onClick={() => setConfirm({ kind: 'delete', id: r.id, title: r.title })}
                        >
                          <Trash2 /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <div className={`print-only ${job?.id === r.id ? '' : 'hidden'}`}>
                    <ResumeRenderer
                      personalDetails={r.doc.personalDetails ?? EMPTY_PERSONAL_DETAILS}
                      sections={r.doc.sections}
                      customization={r.doc.customization ?? DEFAULT_CUSTOMIZATION}
                    />
                  </div>
                </article>
              ))}
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <DataPagination pagination={pagination} onPageChange={setPage} />
      )}

      {shareState && (
        <ShareDialog
          live={shareState.live}
          kind="resume"
          pending={share.isPending}
          onToggle={(live) => share.mutateAsync({ id: shareState.id, live })}
          onClose={() => setShare(null)}
        />
      )}

      <TemplatePickerDialog
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        pendingId={pendingTemplateId}
        onPick={(templateId) =>
          create.mutate(templateId, {
            onSuccess: (resume) => {
              setPickerOpen(false)
              router.push(`/resumes/${resume.id}?first=1`)
            },
          })
        }
      />

      <ConfirmDialog
        open={!!confirm}
        onOpenChange={(open) => !open && setConfirm(null)}
        title={
          confirm?.kind === 'delete'
            ? `Delete "${confirm.title}"?`
            : `Duplicate "${confirm?.title}"?`
        }
        description={
          confirm?.kind === 'delete'
            ? 'This permanently removes the resume and all its sections. This cannot be undone.'
            : 'A full copy including sections and entries will be created.'
        }
        confirmLabel={confirm?.kind === 'delete' ? 'Delete' : 'Duplicate'}
        destructive={confirm?.kind === 'delete'}
        pending={del.isPending || dup.isPending}
        onConfirm={() => {
          if (!confirm) return
          if (confirm.kind === 'delete') del.mutate(confirm.id)
          else dup.mutate(confirm.id)
          setConfirm(null)
        }}
      />
    </div>
  )
}
