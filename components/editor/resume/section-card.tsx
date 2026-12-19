'use client'

import { useState } from 'react'
import { DndContext, PointerSensor, closestCenter, useSensor, useSensors } from '@dnd-kit/core'
import type { DragEndEvent } from '@dnd-kit/core'
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ChevronDown, Eye, EyeOff, GripVertical, Pencil, Plus, Trash2 } from 'lucide-react'
import type { TSection, HeadingStyle } from '@/features/resume/types'
import { SECTION_LABELS } from '@/features/resume/defaults'
import { SECTION_ICONS } from '@/features/resume/section-icons'

export { SECTION_ICONS }

const HEADING_STYLE_OPTIONS: { value: HeadingStyle; label: string }[] = [
  { value: 'line', label: 'Line' },
  { value: 'box', label: 'Solid Box' },
  { value: 'underline', label: 'Underline' },
  { value: 'simple', label: 'Bold' },
  { value: 'topBottomLine', label: 'Top & Bottom' },
  { value: 'thickShortUnderline', label: 'Thick Short' },
  { value: 'thinLine', label: 'Thin Line' },
  { value: 'zigZagLine', label: 'Zigzag' },
  { value: 'dottedLine', label: 'Dotted' },
  { value: 'plain', label: 'Plain' },
  { value: 'sideBar', label: 'Side Bar' },
  { value: 'boxedOutline', label: 'Outlined Box' },
  { value: 'doubleLine', label: 'Double Line' },
]

export function stripHtml(s?: string) {
  return (s || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function entryTitleAndPreview(data: TSection['entries'][number]['data']): {
  title: string
  preview: string
} {
  switch (data.type) {
    case 'work':
      return { title: data.jobTitle || data.employer, preview: stripHtml(data.description) }
    case 'education':
      return { title: data.degree || data.school, preview: stripHtml(data.description) }
    case 'skill':
      return { title: data.skill, preview: stripHtml(data.infoHtml) }
    case 'language':
      return { title: data.language, preview: data.level }
    case 'interest':
      return { title: data.interest, preview: stripHtml(data.infoHtml) }
    case 'profile':
      return { title: 'Summary', preview: stripHtml(data.text) }
    case 'project':
      return { title: data.projectTitle, preview: stripHtml(data.description) }
    case 'certificate':
    case 'publication':
    case 'organisation':
    case 'course':
    case 'award':
      return {
        title: data.title,
        preview: stripHtml('description' in data ? data.description : data.issuer),
      }
    case 'reference':
      return { title: data.name, preview: data.contact }
    case 'declaration':
      return { title: 'Declaration', preview: stripHtml(data.text) }
    default:
      return { title: data.title, preview: stripHtml(data.description) }
  }
}

function SortableEntry({
  entry,
  title,
  preview,
  onEntryClick,
  onToggleHidden,
}: {
  entry: TSection['entries'][number]
  title: string
  preview: string
  onEntryClick: (entryId: string) => void
  onToggleHidden: (entryId: string, hidden: boolean) => void
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: entry.id })
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`bg-card border-border/60 relative flex items-stretch overflow-hidden rounded-lg border ${isDragging ? 'z-10 opacity-50' : ''}`}
    >
      <button
        ref={setActivatorNodeRef}
        type="button"
        aria-label="Drag entry"
        className="text-muted-foreground/40 hover:text-muted-foreground hover:bg-muted/70 flex w-8 shrink-0 cursor-grab touch-none items-center justify-center self-stretch active:cursor-grabbing"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="size-4" />
      </button>
      <button
        type="button"
        onClick={() => onEntryClick(entry.id)}
        className="hover:bg-muted/50 min-w-0 flex-1 basis-0 p-3 pl-1 text-left transition-colors"
      >
        <span
          className={`block truncate text-sm font-medium ${entry.hidden ? 'text-muted-foreground/60 line-through' : ''}`}
        >
          {title}
        </span>
        {preview && (
          <span className="text-muted-foreground mt-0.5 line-clamp-2 block text-xs">{preview}</span>
        )}
      </button>
      <button
        type="button"
        aria-pressed={entry.hidden}
        onPointerDown={(event) => event.stopPropagation()}
        aria-label={entry.hidden ? 'Show in document' : 'Hide from document'}
        title={entry.hidden ? 'Hidden — click to show' : 'Shown — click to hide'}
        onClick={(event) => {
          event.stopPropagation()
          onToggleHidden(entry.id, !entry.hidden)
        }}
        className="text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-ring border-border/50 relative z-10 flex w-11 shrink-0 items-center justify-center self-stretch border-l transition-colors outline-none focus-visible:ring-2 focus-visible:ring-inset"
      >
        {entry.hidden ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
      </button>
    </div>
  )
}

export default function SectionCard({
  section,
  onToggle,
  onDelete,
  onAddEntry,
  onEntryClick,
  saveMeta,
  onSectionHeadingPatch,
  headingStyle,
  showTitle,
  canDelete,
  onReorderEntries,
  onToggleEntryHidden,
}: {
  section: TSection
  onToggle: (hidden: boolean) => void
  onDelete: () => void
  onAddEntry: () => void
  onEntryClick: (entryId: string) => void
  saveMeta: (sectionId: string, patch: { hidden?: boolean; displayName?: string }) => void
  onSectionHeadingPatch: (
    sectionId: string,
    patch: { style?: HeadingStyle; showTitle?: boolean }
  ) => void
  headingStyle: HeadingStyle
  showTitle: boolean
  canDelete: boolean
  onReorderEntries: (sectionId: string, entryIds: string[]) => void
  onToggleEntryHidden: (entryId: string, hidden: boolean) => void
}) {
  const [open, setOpen] = useState(true)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }))

  function handleEntryDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = section.entries.findIndex((e) => e.id === active.id)
    const newIndex = section.entries.findIndex((e) => e.id === over.id)
    if (oldIndex < 0 || newIndex < 0) return
    onReorderEntries(
      section.id,
      arrayMove(section.entries, oldIndex, newIndex).map((e) => e.id)
    )
  }

  function commitEdit() {
    const title = draft.trim()
    setEditing(false)
    if (title && title !== section.displayName) {
      saveMeta(section.id, { displayName: title })
    }
  }

  const isProfile = section.sectionType === 'profile'

  return (
    <div className="border-border/70 bg-card group/section overflow-hidden rounded-xl border">
      <div className="flex items-center gap-1 px-3 py-3">
        {(() => {
          const Icon = SECTION_ICONS[section.sectionType]
          return Icon ? (
            <span className="bg-primary/8 text-primary mr-2 flex size-8 shrink-0 items-center justify-center rounded-lg">
              <Icon className="size-3.5" />
            </span>
          ) : null
        })()}
        {editing ? (
          <Input
            value={draft}
            autoFocus
            aria-label="Section name"
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commitEdit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitEdit()
              if (e.key === 'Escape') setEditing(false)
            }}
            className="h-7"
          />
        ) : (
          <span className="min-w-0 flex-1 truncate text-sm font-semibold">
            {section.displayName}
          </span>
        )}
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Rename section"
          onClick={() => {
            setDraft(section.displayName)
            setEditing(true)
          }}
        >
          <Pencil className="size-3" />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={section.hidden ? 'Show section' : 'Hide section'}
          onPointerDown={(event) => event.stopPropagation()}
          onClick={(event) => {
            event.stopPropagation()
            onToggle(!section.hidden)
          }}
          aria-pressed={section.hidden}
        >
          {section.hidden ? <EyeOff className="size-3" /> : <Eye className="size-3" />}
        </Button>
        {canDelete && (
          <Button
            variant="ghost"
            size="icon-sm"
            className="text-destructive"
            aria-label="Delete section"
            onClick={onDelete}
          >
            <Trash2 className="size-3" />
          </Button>
        )}
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Toggle section"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          <ChevronDown className={`size-4 transition-transform ${open ? 'rotate-180' : ''}`} />
        </Button>
      </div>
      {open && (
        <div className="border-border/50 space-y-3 border-t px-4 pt-3 pb-4">
          <div className="flex flex-wrap items-center gap-2 pb-1">
            <span className="text-muted-foreground text-xs font-medium">Title style</span>
            <Select
              value={headingStyle}
              onValueChange={(v) => onSectionHeadingPatch(section.id, { style: v as HeadingStyle })}
            >
              <SelectTrigger className="h-7 w-[130px] text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {HEADING_STYLE_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onSectionHeadingPatch(section.id, { showTitle: !showTitle })}
            >
              {showTitle ? <Eye className="size-3" /> : <EyeOff className="size-3" />}
              {showTitle ? 'Title shown' : 'Title hidden'}
            </Button>
          </div>
          {isProfile ? (
            section.entries.slice(0, 1).map((entry) => {
              const { title, preview } = entryTitleAndPreview(entry.data)
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => onEntryClick(entry.id)}
                  className="hover:bg-muted/50 w-full rounded-lg border p-3 text-left transition-colors"
                >
                  <span className="block truncate text-sm font-medium">{title || 'Summary'}</span>
                  {preview && (
                    <span className="text-muted-foreground mt-0.5 line-clamp-2 block text-xs">
                      {preview}
                    </span>
                  )}
                </button>
              )
            })
          ) : (
            <>
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleEntryDragEnd}
              >
                <SortableContext
                  items={section.entries.map((e) => e.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-2">
                    {section.entries.map((entry) => {
                      const { title, preview } = entryTitleAndPreview(entry.data)
                      return (
                        <SortableEntry
                          key={entry.id}
                          entry={entry}
                          title={title || SECTION_LABELS[section.sectionType]}
                          preview={preview}
                          onEntryClick={onEntryClick}
                          onToggleHidden={onToggleEntryHidden}
                        />
                      )
                    })}
                  </div>
                </SortableContext>
              </DndContext>
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground w-full justify-start text-xs"
                onClick={onAddEntry}
              >
                <Plus className="size-3.5" /> Add entry
              </Button>
            </>
          )}
        </div>
      )}
    </div>
  )
}
