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
  Mail,
  Pencil,
} from 'lucide-react'
import {
  useListLetterPreviews,
  useCreateLetterFromTemplate,
  useDeleteLetter,
  useDuplicateLetter,
} from '@/features/letter/hooks/letter.hooks'
import { useShareLetter } from '@/features/share/share.hooks'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { LetterTemplatePickerDialog } from '@/features/letter/components/letter-template-picker-dialog'
import { PreviewFrame } from '@/components/common/preview-frame'
import { ConfirmDialog } from '@/components/common/confirm-dialog'
import { DataPagination } from '@/components/common/data-pagination'
import { ShareDialog } from '@/components/common/share-button'
import { PageHeader } from '@/components/common/page-header'
import { EmptyState } from '@/components/common/empty-state'
import { LetterRenderer } from '@/features/letter/components/letter-renderer'
import { normalizeLetterDesign } from '@/features/letter/types'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu'
import { usePrintNode } from '@/lib/use-print'
import { formatDistanceToNow } from 'date-fns'

export default function LettersPage() {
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
  const { data, isLoading } = useListLetterPreviews(page, debouncedSearch)
  const letters = data?.letters
  const pagination = data?.pagination
  const router = useRouter()
  const create = useCreateLetterFromTemplate()
  const pendingTemplateId = create.isPending
    ? ((create.variables as string | undefined) ?? null)
    : null
  const [pickerOpen, setPickerOpen] = useState(false)
  const del = useDeleteLetter()
  const dup = useDuplicateLetter()
  const share = useShareLetter()
  const { print, job } = usePrintNode()
  const [confirm, setConfirm] = useState<{
    kind: 'delete' | 'duplicate'
    id: string
    title: string
  } | null>(null)
  const [menuId, setMenuId] = useState<string | null>(null)
  const [shareState, setShare] = useState<{ id: string; live: boolean } | null>(null)

  const isEmpty = !isLoading && letters?.length === 0

  return (
    <div className="space-y-6">
      <PageHeader
        title="Cover Letters"
        description={
          debouncedSearch
            ? `Results for “${debouncedSearch}”`
            : 'Letters you can tailor to each application, matched to your resume design.'
        }
      >
        <div className="relative w-full sm:w-72">
          <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search letters..."
            aria-label="Search cover letters"
            className="pl-9"
          />
        </div>
        <Button
          onClick={() => setPickerOpen(true)}
          disabled={create.isPending}
          aria-label="Create a new cover letter"
        >
          <Plus className="size-4" />
          New letter
        </Button>
      </PageHeader>

      {isEmpty ? (
        <EmptyState
          icon={debouncedSearch ? Search : Mail}
          title={debouncedSearch ? 'No matching letters' : 'No cover letters yet'}
          description={
            debouncedSearch
              ? 'Try a different search term, or create a letter from one of the templates.'
              : 'Pick a template to start — the layout already matches a matching resume style.'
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
              New letter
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
            : letters?.map((l) => (
                <article key={l.id} className="group relative flex flex-col">
                  <div className="relative">
                    <div
                      className="pointer-events-none rounded-xl transition-transform duration-200 ease-smooth group-hover:-translate-y-1"
                      inert
                    >
                      <PreviewFrame>
                        <LetterRenderer
                          form={l}
                          design={normalizeLetterDesign(l.design)}
                          showPlaceholder
                        />
                      </PreviewFrame>
                    </div>
                    <Link
                      href={`/letters/${l.id}`}
                      aria-label={`Edit ${l.title}`}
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
                          href={`/letters/${l.id}`}
                          className="truncate text-sm font-medium hover:underline"
                        >
                          {l.title}
                        </Link>
                        {l.webResumeLive && (
                          <Badge variant="secondary" className="shrink-0 text-[10px]">
                            Shared
                          </Badge>
                        )}
                      </div>
                      <p className="text-muted-foreground mt-0.5 truncate text-xs">
                        Updated{' '}
                        {formatDistanceToNow(new Date(l.updatedAt), { addSuffix: true })}
                      </p>
                    </div>
                    <DropdownMenu
                      open={menuId === l.id}
                      onOpenChange={(o) => setMenuId(o ? l.id : null)}
                    >
                      <DropdownMenuTrigger
                        render={
                          <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${l.title}`}>
                            <MoreVertical className="size-4" />
                          </Button>
                        }
                      />
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => setConfirm({ kind: 'duplicate', id: l.id, title: l.title })}
                        >
                          <Copy /> Duplicate
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() =>
                            print(
                              l.id,
                              (
                                normalizeLetterDesign(l.design).customization.fileName ||
                                l.title ||
                                'cover-letter'
                              ).replace(/\.pdf$/i, '')
                            )
                          }
                        >
                          <Download /> Download
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => {
                            setMenuId(null)
                            setShare({ id: l.id, live: l.webResumeLive })
                          }}
                        >
                          <Link2 /> Share
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          variant="destructive"
                          onClick={() => setConfirm({ kind: 'delete', id: l.id, title: l.title })}
                        >
                          <Trash2 /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <div className={`print-only ${job?.id === l.id ? '' : 'hidden'}`}>
                    <LetterRenderer
                      form={l}
                      design={normalizeLetterDesign(l.design)}
                      showPlaceholder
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
          kind="letter"
          pending={share.isPending}
          onToggle={(live) => share.mutateAsync({ id: shareState.id, live })}
          onClose={() => setShare(null)}
        />
      )}

      <LetterTemplatePickerDialog
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        pendingId={pendingTemplateId}
        onPick={(templateId) =>
          create.mutate(templateId, {
            onSuccess: (letter) => {
              setPickerOpen(false)
              router.push(`/letters/${letter.id}?first=1`)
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
            ? 'This permanently removes the cover letter. This cannot be undone.'
            : 'A full copy of the cover letter will be created.'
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
