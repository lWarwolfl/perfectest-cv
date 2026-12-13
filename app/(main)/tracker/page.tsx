'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import {
  getTrackerAction,
  saveCardAction,
  moveCardAction,
  deleteCardAction,
  deleteColumnAction,
  saveColumnsAction,
} from '@/server/tracker/tracker.actions'
import { cn, getErrorMessage, uid } from '@/lib/utils'
import { QUERY_KEYS } from '@/features/queries/keys'
import { useListResumes } from '@/features/resume/hooks/resume.hooks'
import { useListLetters } from '@/features/letter/hooks/letter.hooks'
import type { TTrackerCard } from '@/drizzle/schema'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { LabeledInput, LabeledTextarea } from '@/components/ui/labeled'
import { ColorPicker } from '@/components/ui/color-picker'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { PageHeader } from '@/components/common/page-header'
import { EmptyState } from '@/components/common/empty-state'
import { CreateCard } from '@/components/common/create-card'
import { ConfirmDialog } from '@/components/common/confirm-dialog'
import {
  Banknote,
  Briefcase,
  Calendar,
  ExternalLink,
  Eye,
  FileText,
  Mail,
  Columns3,
  MoreVertical,
  Pencil,
  Plus,
  Search,
  SearchX,
  Table2,
  Trash2,
  X,
} from 'lucide-react'

const TRACKER_VIEW_KEY = 'perfectest-cv.tracker-view'

type TrackerData = Awaited<ReturnType<typeof getTrackerAction>>
type Todo = { id: string; todo: string; done: boolean }

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-muted-foreground text-[11px] font-semibold tracking-wider uppercase">
      {children}
    </p>
  )
}

function formatApplied(value?: string) {
  if (!value) return ''
  const date = new Date(value)
  return isNaN(date.getTime()) ? value : date.toLocaleDateString()
}

function CardEditor({
  card,
  colId,
  trackerId,
  open,
  onOpenChange,
  resumes,
  letters,
}: {
  card: Partial<TTrackerCard> | null
  colId: string
  trackerId: string
  open: boolean
  onOpenChange: (v: boolean) => void
  resumes: { id: string; title: string }[]
  letters: { id: string; title: string }[]
}) {
  const qc = useQueryClient()
  const save = useMutation({
    mutationFn: (data: Partial<TTrackerCard>) => saveCardAction(data, colId, trackerId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [QUERY_KEYS.TRACKERS] })
      toast.success('Saved')
      onOpenChange(false)
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  })
  const [form, setForm] = useState<Partial<TTrackerCard>>({
    company: '',
    jobTitle: '',
    location: '',
    salary: '',
    link: '',
    tags: [],
    jobDescription: '',
    notes: '',
    todos: [],
    resumeVersionId: null,
    coverLetterVersionId: null,
  })

  useEffect(() => {
    if (card) setForm({ ...card })
  }, [card])

  const todos = (form.todos as Todo[]) || []

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{card?.id ? 'Edit job' : 'Add job'}</DialogTitle>
        </DialogHeader>
        <div className="max-h-[60vh] space-y-4 overflow-y-auto pr-1">
          <div className="grid gap-3 sm:grid-cols-2">
            <LabeledInput
              label="Company"
              placeholder="Company"
              value={(form.company as string) || ''}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
            />
            <LabeledInput
              label="Job title"
              placeholder="Job Title"
              value={(form.jobTitle as string) || ''}
              onChange={(e) => setForm({ ...form, jobTitle: e.target.value })}
            />
            <LabeledInput
              label="Location"
              placeholder="Location"
              value={(form.location as string) || ''}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
            <LabeledInput
              label="Salary"
              placeholder="Salary"
              value={(form.salary as string) || ''}
              onChange={(e) => setForm({ ...form, salary: e.target.value })}
            />
          </div>
          <LabeledInput
            label="Job URL"
            type="url"
            placeholder="https://..."
            value={(form.link as string) || ''}
            onChange={(e) => setForm({ ...form, link: e.target.value })}
          />
          <LabeledInput
            label="Tags"
            placeholder="Tags (comma-separated)"
            value={((form.tags as string[]) || []).join(', ')}
            onChange={(e) =>
              setForm({
                ...form,
                tags: e.target.value
                  .split(',')
                  .map((t) => t.trim())
                  .filter(Boolean),
              })
            }
          />
          <LabeledTextarea
            label="Job description"
            placeholder="Job Description"
            value={(form.jobDescription as string) || ''}
            onChange={(e) => setForm({ ...form, jobDescription: e.target.value })}
            className="min-h-[80px]"
          />
          <LabeledTextarea
            label="Notes"
            placeholder="Notes"
            value={(form.notes as string) || ''}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="min-h-[60px]"
          />

          <div className="space-y-3 pt-1">
            <SectionLabel>What I sent</SectionLabel>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <p className="mb-1.5 text-xs font-medium" id="card-resume-version">
                  Resume version
                </p>
                <Select
                  value={(form.resumeVersionId as string) || ''}
                  onValueChange={(v) => setForm({ ...form, resumeVersionId: v || null })}
                >
                  <SelectTrigger aria-labelledby="card-resume-version" className="w-full">
                    <SelectValue placeholder="None" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">None</SelectItem>
                    {resumes.map((r) => (
                      <SelectItem key={r.id} value={r.id}>
                        {r.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <p className="mb-1.5 text-xs font-medium" id="card-letter-version">
                  Cover letter version
                </p>
                <Select
                  value={(form.coverLetterVersionId as string) || ''}
                  onValueChange={(v) => setForm({ ...form, coverLetterVersionId: v || null })}
                >
                  <SelectTrigger aria-labelledby="card-letter-version" className="w-full">
                    <SelectValue placeholder="None" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">None</SelectItem>
                    {letters.map((l) => (
                      <SelectItem key={l.id} value={l.id}>
                        {l.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <SectionLabel>To-dos</SectionLabel>
            {todos.map((todo, i) => (
              <div key={todo.id} className="flex items-center gap-2">
                <Checkbox
                  checked={todo.done}
                  onCheckedChange={() => {
                    const next = [...todos]
                    next[i] = { ...todo, done: !todo.done }
                    setForm({ ...form, todos: next })
                  }}
                  aria-label={`Mark to-do ${i + 1} done`}
                />
                <LabeledInput
                  label={`Todo ${i + 1}`}
                  hideLabel
                  value={todo.todo}
                  onChange={(e) => {
                    const next = [...todos]
                    next[i] = { ...todo, todo: e.target.value }
                    setForm({ ...form, todos: next })
                  }}
                  className="flex-1"
                />
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="size-10 shrink-0 md:size-8"
                  aria-label={`Delete to-do ${i + 1}`}
                  onClick={() => setForm({ ...form, todos: todos.filter((_, j) => j !== i) })}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            ))}
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                setForm({ ...form, todos: [...todos, { id: uid(), todo: '', done: false }] })
              }
            >
              <Plus className="size-3.5" /> Add to-do
            </Button>
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={() => save.mutate({ ...form, id: card?.id })} disabled={save.isPending}>
            {save.isPending ? 'Saving...' : 'Save'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function JobFact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2">
      <dt className="text-muted-foreground shrink-0 text-xs">{label}</dt>
      <dd className="min-w-0 text-right text-sm">{children}</dd>
    </div>
  )
}

function JobView({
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

export default function TrackerPage() {
  const qc = useQueryClient()
  const { data: tracker, isLoading } = useQuery({
    queryKey: [QUERY_KEYS.TRACKERS],
    queryFn: getTrackerAction,
  })
  const { data: resumes } = useListResumes()
  const { data: letters } = useListLetters()
  const [editingCard, setEditingCard] = useState<Partial<TTrackerCard> | null>(null)
  const [editingCol, setEditingCol] = useState('')
  const [cardOpen, setCardOpen] = useState(false)
  const [dragOver, setDragOver] = useState<string | null>(null)
  const [view, setView] = useState<'board' | 'table'>('board')
  const [viewingId, setViewingId] = useState<string | null>(null)
  useEffect(() => {
    const stored = window.localStorage.getItem(TRACKER_VIEW_KEY)
    if (stored === 'board' || stored === 'table') setView(stored)
  }, [])
  const [confirmDelete, setConfirmDelete] = useState<{
    kind: 'card' | 'column'
    id: string
    title: string
  } | null>(null)

  const moveCard = useMutation({
    mutationFn: ({
      trackerId,
      cardId,
      toColId,
      toIndex,
    }: {
      trackerId: string
      cardId: string
      toColId: string
      toIndex: number
    }) => moveCardAction(trackerId, cardId, toColId, toIndex),
    onMutate: async ({ cardId, toColId, toIndex }) => {
      await qc.cancelQueries({ queryKey: [QUERY_KEYS.TRACKERS] })
      const prev = qc.getQueryData<TrackerData>([QUERY_KEYS.TRACKERS])
      qc.setQueryData<TrackerData>([QUERY_KEYS.TRACKERS], (old) =>
        old
          ? {
              ...old,
              columns: old.columns.map((c) => {
                if (c.id === toColId) {
                  const ids = c.cardIds.filter((id) => id !== cardId)
                  ids.splice(toIndex, 0, cardId)
                  return { ...c, cardIds: ids }
                }
                return c.cardIds.includes(cardId)
                  ? { ...c, cardIds: c.cardIds.filter((id) => id !== cardId) }
                  : c
              }),
            }
          : old
      )
      return { prev }
    },
    onError: (e, _vars, ctx) => {
      if (ctx?.prev) qc.setQueryData([QUERY_KEYS.TRACKERS], ctx.prev)
      toast.error(getErrorMessage(e))
    },
    onSettled: () => qc.invalidateQueries({ queryKey: [QUERY_KEYS.TRACKERS] }),
  })

  const deleteCard = useMutation({
    mutationFn: ({ cardId, trackerId }: { cardId: string; trackerId: string }) =>
      deleteCardAction(cardId, trackerId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [QUERY_KEYS.TRACKERS] })
      toast.success('Deleted')
    },
  })

  const deleteCol = useMutation({
    mutationFn: ({ columnId, trackerId }: { columnId: string; trackerId: string }) =>
      deleteColumnAction(columnId, trackerId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [QUERY_KEYS.TRACKERS] })
      toast.success('Column deleted')
    },
  })

  const addColMutation = useMutation({
    mutationFn: (name: string) => {
      const cols = [
        ...(tracker?.columns || []),
        { id: uid(), name: name || 'New Column', cardIds: [] as string[] },
      ]
      return saveColumnsAction(tracker!.id, cols)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: [QUERY_KEYS.TRACKERS] }),
  })

  function handleDragStart(e: React.DragEvent, cardId: string, _colId: string) {
    e.dataTransfer.setData('cardId', cardId)
    e.dataTransfer.setData('fromColId', _colId)
  }

  function handleDrop(e: React.DragEvent, toColId: string) {
    e.preventDefault()
    setDragOver(null)
    const cardId = e.dataTransfer.getData('cardId')
    const fromColId = e.dataTransfer.getData('fromColId')
    if (fromColId !== toColId && tracker) {
      moveCard.mutate({ trackerId: tracker.id, cardId, toColId, toIndex: 0 })
    }
  }

  const allCards = tracker?.cards || []
  const columns = tracker?.columns || []

  function openCardEditor(card: Partial<TTrackerCard>, colId: string) {
    setEditingCard(card)
    setEditingCol(colId)
    setCardOpen(true)
  }

  function openJobView(cardId: string) {
    setViewingId(cardId)
  }

  function openNewCard(colId?: string) {
    setEditingCard({})
    setEditingCol(colId || columns[0]?.id)
    setCardOpen(true)
  }

  function selectView(next: 'board' | 'table') {
    setView(next)
    window.localStorage.setItem(TRACKER_VIEW_KEY, next)
  }

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [tagFilter, setTagFilter] = useState('all')
  const allTags = [...new Set(allCards.flatMap((c) => (c.tags as string[]) || []))].sort()
  const hasFilter = !!search.trim() || statusFilter !== 'all' || tagFilter !== 'all'
  const matchesSearch = (card: TTrackerCard) => {
    const q = search.trim().toLowerCase()
    if (!q) return true
    return [card.company, card.jobTitle, card.location]
      .filter(Boolean)
      .some((v) => (v as string).toLowerCase().includes(q))
  }
  const matchesTag = (card: TTrackerCard) =>
    tagFilter === 'all' || ((card.tags as string[]) || []).includes(tagFilter)
  const columnOf = (cardId: string) => columns.find((c) => c.cardIds?.includes(cardId))
  const viewingCard = allCards.find((card) => card.id === viewingId) ?? null
  const viewingResume = resumes?.find((resume) => resume.id === viewingCard?.resumeVersionId)
  const viewingLetter = letters?.find((letter) => letter.id === viewingCard?.coverLetterVersionId)
  const visibleCards = allCards.filter(
    (card) =>
      matchesSearch(card) &&
      matchesTag(card) &&
      (statusFilter === 'all' || columnOf(card.id)?.id === statusFilter)
  )
  const shownColumns =
    statusFilter === 'all' ? columns : columns.filter((c) => c.id === statusFilter)
  const clearFilters = () => {
    setSearch('')
    setStatusFilter('all')
    setTagFilter('all')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Job Tracker"
        description={
          view === 'board'
            ? 'Every application you are chasing, grouped by stage. Drag cards between columns as things move.'
            : 'Every application you are chasing, in one list. Change the stage from the row.'
        }
      >
        <Button onClick={() => openNewCard()}>
          <Plus className="size-4" /> Add job
        </Button>
      </PageHeader>

      <div className="border-border bg-card/80 sticky top-[3.4rem] z-20 flex flex-wrap items-center gap-2 rounded-2xl border p-2 shadow-xs backdrop-blur-md md:top-4">
        <div className="relative min-w-[10rem] flex-1 sm:max-w-xs">
          <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search company, title, location..."
            aria-label="Search jobs"
            className="pl-8"
          />
        </div>
        <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v ?? 'all')}>
          <SelectTrigger aria-label="Filter by stage" className="w-32 sm:w-40">
            <SelectValue placeholder="All stages" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All stages</SelectItem>
            {columns.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={tagFilter} onValueChange={(v) => setTagFilter(v ?? 'all')}>
          <SelectTrigger aria-label="Filter by tag" className="w-28 sm:w-36">
            <SelectValue placeholder="All tags" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All tags</SelectItem>
            {allTags.map((t) => (
              <SelectItem key={t} value={t}>
                {t}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {hasFilter && (
          <Button variant="ghost" onClick={clearFilters}>
            <X className="size-4" /> Clear
          </Button>
        )}
        <div className="ml-auto flex items-center gap-3">
          <Tabs value={view} onValueChange={(v) => selectView(v as 'board' | 'table')}>
            <TabsList aria-label="Tracker view">
              <TabsTrigger value="board" className="px-2.5">
                <Columns3 className="size-4" />
                Board
              </TabsTrigger>
              <TabsTrigger value="table" className="px-2.5">
                <Table2 className="size-4" />
                Table
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <span className="text-muted-foreground text-xs tabular-nums">
            {hasFilter
              ? `${visibleCards.length} of ${allCards.length} jobs`
              : `${allCards.length} ${allCards.length === 1 ? 'job' : 'jobs'}`}
          </span>
        </div>
      </div>

      {view === 'board' ? (
        <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 md:-mx-7 md:h-[calc(100dvh-13.5rem)] md:min-h-[24rem] md:snap-none md:px-7">
          {isLoading
            ? Array.from({ length: 4 }, (_, i) => (
                <div
                  key={i}
                  className="bg-muted/40 flex w-[17rem] shrink-0 flex-col gap-2 rounded-2xl p-3 md:w-72"
                >
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-20 w-full rounded-xl" />
                  <Skeleton className="h-20 w-full rounded-xl" />
                </div>
              ))
            : shownColumns.map((col) => {
                const colCards = (col.cardIds || [])
                  .map((id) => visibleCards.find((c) => c.id === id))
                  .filter((c): c is TTrackerCard => !!c)
                const total = col.cardIds?.length || 0
                return (
                  <section
                    key={col.id}
                    aria-label={col.name}
                    className={cn(
                      'bg-muted/40 border-border/70 flex w-[17rem] shrink-0 snap-start flex-col rounded-2xl border transition-colors md:w-72',
                      dragOver === col.id && 'border-primary bg-primary/5'
                    )}
                    onDragOver={(e) => {
                      e.preventDefault()
                      setDragOver(col.id)
                    }}
                    onDragLeave={(e) => {
                      if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragOver(null)
                    }}
                    onDrop={(e) => handleDrop(e, col.id)}
                  >
                    <div className="flex items-center gap-1.5 px-2.5 pt-2.5 pb-2">
                      <ColorPicker
                        value={col.color || '#243e66'}
                        onChange={(hex) => {
                          const cols = columns.map((c) =>
                            c.id === col.id ? { ...c, color: hex } : c
                          )
                          saveColumnsAction(tracker!.id, cols).then(() =>
                            qc.invalidateQueries({ queryKey: [QUERY_KEYS.TRACKERS] })
                          )
                        }}
                        className="border-background size-10 shrink-0 rounded-full border-2 shadow-sm md:size-7"
                      />
                      <h2 className="min-w-0 flex-1 truncate text-sm font-semibold">{col.name}</h2>
                      <span className="border-border bg-background text-muted-foreground shrink-0 rounded-full border px-1.5 py-0.5 text-[11px] font-semibold tabular-nums">
                        {colCards.length}
                        {hasFilter && total !== colCards.length ? `/${total}` : ''}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="size-10 shrink-0 md:size-8"
                        aria-label={`Add job to ${col.name}`}
                        onClick={() => openNewCard(col.id)}
                      >
                        <Plus className="size-4" />
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          render={
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              className="size-10 shrink-0 md:size-8"
                              aria-label={`Options for ${col.name}`}
                            >
                              <MoreVertical className="size-4" />
                            </Button>
                          }
                        />
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => openNewCard(col.id)}>
                            <Plus /> Add job
                          </DropdownMenuItem>
                          {columns.length > 1 && (
                            <DropdownMenuItem
                              variant="destructive"
                              onClick={() =>
                                setConfirmDelete({ kind: 'column', id: col.id, title: col.name })
                              }
                            >
                              <Trash2 /> Delete
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    <ScrollArea className="min-h-0 flex-1 px-2 pb-2">
                      <div className="space-y-2">
                        {colCards.map((card) => {
                          const resume = resumes?.find((r) => r.id === card.resumeVersionId)
                          const letter = letters?.find((l) => l.id === card.coverLetterVersionId)
                          const applied = formatApplied(card.dateApplied)
                          const tags = (card.tags as string[]) || []
                          return (
                            <div
                              key={card.id}
                              role="button"
                              tabIndex={0}
                              draggable
                              aria-label={`View ${card.jobTitle || 'job'}${card.company ? ` at ${card.company}` : ''}`}
                              onDragStart={(e) => handleDragStart(e, card.id, col.id)}
                              onClick={() => openJobView(card.id)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault()
                                  openJobView(card.id)
                                }
                              }}
                              className="bg-card border-border hover:border-primary/50 focus-visible:border-ring focus-visible:ring-ring/40 cursor-grab rounded-xl border p-3 shadow-xs transition-[color,background-color,border-color,box-shadow] duration-150 outline-none hover:shadow-sm focus-visible:ring-3 active:cursor-grabbing"
                            >
                              <p className="line-clamp-2 text-sm leading-snug font-semibold">
                                {card.jobTitle || 'Untitled role'}
                              </p>
                              <p className="text-muted-foreground mt-0.5 truncate text-xs">
                                {card.company || 'No company'}
                                {card.location ? ` · ${card.location}` : ''}
                              </p>
                              {tags.length > 0 && (
                                <div className="mt-2 flex flex-wrap items-center gap-1">
                                  {tags.slice(0, 3).map((t, i) => (
                                    <Badge
                                      key={i}
                                      variant="secondary"
                                      className="bg-muted text-muted-foreground h-5 px-2 text-[10px] font-medium"
                                    >
                                      {t}
                                    </Badge>
                                  ))}
                                  {tags.length > 3 && (
                                    <span className="text-muted-foreground text-[10px] font-medium">
                                      +{tags.length - 3}
                                    </span>
                                  )}
                                </div>
                              )}
                              {(applied || card.salary || card.link || resume || letter) && (
                                <div className="text-muted-foreground mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
                                  {applied && (
                                    <span className="inline-flex items-center gap-1">
                                      <Calendar className="size-3 shrink-0" aria-hidden />
                                      {applied}
                                    </span>
                                  )}
                                  {card.salary && (
                                    <span className="inline-flex min-w-0 items-center gap-1">
                                      <Banknote className="size-3 shrink-0" aria-hidden />
                                      <span className="max-w-24 truncate">{card.salary}</span>
                                    </span>
                                  )}
                                  {card.link && (
                                    <a
                                      href={card.link}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      draggable={false}
                                      onClick={(e) => e.stopPropagation()}
                                      aria-label={`Open job listing for ${card.jobTitle || card.company || 'this job'}`}
                                      className="hover:text-primary inline-flex items-center gap-1 underline-offset-2 hover:underline"
                                    >
                                      <ExternalLink className="size-3 shrink-0" aria-hidden />
                                      Listing
                                    </a>
                                  )}
                                  {resume && (
                                    <span
                                      className="inline-flex min-w-0 items-center gap-1"
                                      title={`Resume version: ${resume.title}`}
                                    >
                                      <FileText className="size-3 shrink-0" aria-hidden />
                                      <span className="max-w-20 truncate">{resume.title}</span>
                                    </span>
                                  )}
                                  {letter && (
                                    <span
                                      className="inline-flex min-w-0 items-center gap-1"
                                      title={`Cover letter version: ${letter.title}`}
                                    >
                                      <Mail className="size-3 shrink-0" aria-hidden />
                                      <span className="max-w-20 truncate">{letter.title}</span>
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          )
                        })}
                        {colCards.length === 0 && (
                          <div className="border-border/70 flex flex-col items-center gap-1 rounded-xl border border-dashed px-3 py-6 text-center">
                            <p className="text-xs font-medium">
                              {total > 0 ? 'No matches' : 'No jobs yet'}
                            </p>
                            <p className="text-muted-foreground text-[11px] text-pretty">
                              {total > 0
                                ? 'Nothing in this stage matches your filters.'
                                : 'Add the first job in this stage.'}
                            </p>
                            {total === 0 && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="mt-1"
                                onClick={() => openNewCard(col.id)}
                              >
                                <Plus className="size-3.5" /> Add job
                              </Button>
                            )}
                          </div>
                        )}
                      </div>
                    </ScrollArea>
                  </section>
                )
              })}
          {!isLoading && (
            <CreateCard
              label="Column name"
              buttonLabel="Add column"
              className="border-border bg-muted/30 w-[17rem] shrink-0 justify-center rounded-2xl md:w-72"
              pending={addColMutation.isPending}
              onCreate={(name) => addColMutation.mutate(name)}
            />
          )}
        </div>
      ) : isLoading ? (
        <Skeleton className="h-96 w-full rounded-2xl" />
      ) : visibleCards.length === 0 ? (
        <EmptyState
          icon={hasFilter ? SearchX : Briefcase}
          title={hasFilter ? 'No matching jobs' : 'No jobs tracked yet'}
          description={
            hasFilter
              ? 'Try another search term, or clear the filters to see everything again.'
              : 'Add your first application, then drag it through the stages as it progresses.'
          }
        >
          {hasFilter ? (
            <Button variant="outline" onClick={clearFilters}>
              <X className="size-4" /> Clear filters
            </Button>
          ) : (
            <Button onClick={() => openNewCard()}>
              <Plus className="size-4" /> Add job
            </Button>
          )}
        </EmptyState>
      ) : (
        <div className="border-border bg-card overflow-hidden rounded-2xl border">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr className="border-border border-b">
                  <th className="text-muted-foreground px-3 py-2.5 text-left text-[11px] font-semibold tracking-wider uppercase">
                    Company
                  </th>
                  <th className="text-muted-foreground px-3 py-2.5 text-left text-[11px] font-semibold tracking-wider uppercase">
                    Job title
                  </th>
                  <th className="text-muted-foreground px-3 py-2.5 text-left text-[11px] font-semibold tracking-wider uppercase">
                    Stage
                  </th>
                  <th className="text-muted-foreground px-3 py-2.5 text-left text-[11px] font-semibold tracking-wider uppercase">
                    Location
                  </th>
                  <th className="text-muted-foreground px-3 py-2.5 text-left text-[11px] font-semibold tracking-wider uppercase">
                    Applied
                  </th>
                  <th className="text-muted-foreground px-3 py-2.5 text-left text-[11px] font-semibold tracking-wider uppercase">
                    Resume
                  </th>
                  <th className="text-muted-foreground px-3 py-2.5 text-left text-[11px] font-semibold tracking-wider uppercase">
                    Letter
                  </th>
                  <th className="px-3 py-2.5">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {visibleCards.map((card) => {
                  const col = columnOf(card.id)
                  const resume = resumes?.find((r) => r.id === card.resumeVersionId)
                  const letter = letters?.find((l) => l.id === card.coverLetterVersionId)
                  return (
                    <tr
                      key={card.id}
                      className="border-border hover:bg-muted/40 cursor-pointer border-b transition-colors last:border-0"
                      onClick={() => openJobView(card.id)}
                    >
                      <td className="px-3 py-2.5 font-medium">{card.company}</td>
                      <td className="px-3 py-2.5">{card.jobTitle}</td>
                      <td className="px-3 py-2.5" onClick={(e) => e.stopPropagation()}>
                        <Select
                          value={col?.id || ''}
                          onValueChange={(v) => {
                            if (!tracker || !v || v === col?.id) return
                            moveCard.mutate({
                              trackerId: tracker.id,
                              cardId: card.id,
                              toColId: v,
                              toIndex: 0,
                            })
                          }}
                        >
                          <SelectTrigger
                            size="sm"
                            aria-label={`Stage for ${card.jobTitle || card.company || 'job'}`}
                            className="max-w-44"
                          >
                            <SelectValue placeholder="Stage" />
                          </SelectTrigger>
                          <SelectContent>
                            {columns.map((c) => (
                              <SelectItem key={c.id} value={c.id}>
                                <span
                                  aria-hidden
                                  className={cn(
                                    'size-2 shrink-0 rounded-full',
                                    !c.color && 'bg-muted-foreground'
                                  )}
                                  style={c.color ? { backgroundColor: c.color } : undefined}
                                />
                                {c.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </td>
                      <td className="text-muted-foreground px-3 py-2.5">{card.location}</td>
                      <td className="text-muted-foreground px-3 py-2.5">
                        {formatApplied(card.dateApplied) || '-'}
                      </td>
                      <td className="text-muted-foreground px-3 py-2.5 text-xs">
                        {resume ? resume.title : '-'}
                      </td>
                      <td className="text-muted-foreground px-3 py-2.5 text-xs">
                        {letter ? letter.title : '-'}
                      </td>
                      <td className="px-3 py-2.5" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`View ${card.jobTitle || card.company || 'job'}`}
                            onClick={() => openJobView(card.id)}
                          >
                            <Eye className="size-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Edit ${card.jobTitle || card.company || 'job'}`}
                            onClick={() => openCardEditor(card, col?.id || '')}
                          >
                            <Pencil className="size-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Delete ${card.jobTitle || card.company || 'job'}`}
                            onClick={() =>
                              setConfirmDelete({
                                kind: 'card',
                                id: card.id,
                                title:
                                  [card.jobTitle, card.company].filter(Boolean).join(' at ') ||
                                  'this job',
                              })
                            }
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <JobView
        card={viewingCard}
        column={viewingCard ? columnOf(viewingCard.id) : undefined}
        resumeTitle={viewingResume?.title ?? null}
        letterTitle={viewingLetter?.title ?? null}
        open={!!viewingCard}
        onOpenChange={(open) => {
          if (!open) setViewingId(null)
        }}
        onEdit={() => {
          if (!viewingCard) return
          const colId = columnOf(viewingCard.id)?.id || ''
          setViewingId(null)
          openCardEditor(viewingCard, colId)
        }}
        onDelete={() => {
          if (!viewingCard) return
          setViewingId(null)
          setConfirmDelete({
            kind: 'card',
            id: viewingCard.id,
            title:
              [viewingCard.jobTitle, viewingCard.company].filter(Boolean).join(' at ') || 'this job',
          })
        }}
      />

      <CardEditor
        card={editingCard}
        colId={editingCol}
        trackerId={tracker?.id || ''}
        open={cardOpen}
        onOpenChange={setCardOpen}
        resumes={resumes || []}
        letters={letters || []}
      />

      <ConfirmDialog
        open={!!confirmDelete}
        onOpenChange={(open) => !open && setConfirmDelete(null)}
        title={
          confirmDelete?.kind === 'column'
            ? `Delete "${confirmDelete.title}" column?`
            : `Delete "${confirmDelete?.title}"?`
        }
        description={
          confirmDelete?.kind === 'column'
            ? 'This permanently removes the column and all jobs in it. This cannot be undone.'
            : 'This permanently removes the job and all its details. This cannot be undone.'
        }
        confirmLabel="Delete"
        destructive
        pending={deleteCard.isPending || deleteCol.isPending}
        onConfirm={() => {
          if (!confirmDelete || !tracker) return
          if (confirmDelete.kind === 'card')
            deleteCard.mutate({ cardId: confirmDelete.id, trackerId: tracker.id })
          else deleteCol.mutate({ columnId: confirmDelete.id, trackerId: tracker.id })
          setConfirmDelete(null)
        }}
      />
    </div>
  )
}
