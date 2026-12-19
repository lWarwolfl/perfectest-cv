'use client'

import { useState } from 'react'
import { EntryForm, PersonalDetailsForm } from '@/components/editor/resume/entry-form'
import SectionCard, { entryTitleAndPreview } from '@/components/editor/resume/section-card'
import { SECTION_LABELS } from '@/features/resume/defaults'
import { SECTION_ICONS } from '@/features/resume/section-icons'
import { Button } from '@/components/ui/button'
import { UserRound, ChevronDown, Plus, ArrowLeft } from 'lucide-react'
import AddSectionModal from '@/components/editor/add-section-modal'
import type {
  TSection,
  PersonalDetails,
  Customization,
  SectionType,
  EntryData,
  HeadingStyle,
} from '@/features/resume/types'

interface ResumeSidebarProps {
  sections: TSection[]
  personal: PersonalDetails
  custom: Customization
  editing: { sectionId: string; entryId: string } | null
  detailsOpen: boolean
  onDetailsOpenChange: (open: boolean) => void
  onPatchPersonal: (patch: Partial<PersonalDetails>) => void
  onToggleSection: (sectionId: string, hidden: boolean) => void
  onDeleteSection: (sectionId: string) => void
  onAddEntry: (sectionId: string) => void
  onEntryClick: (sectionId: string, entryId: string) => void
  onSaveMeta: (sectionId: string, patch: { hidden?: boolean; displayName?: string }) => void
  onSectionHeadingPatch: (
    sectionId: string,
    patch: { style?: HeadingStyle; showTitle?: boolean }
  ) => void
  onAddSection: (type: SectionType) => void
  onUpdateEntry: (sectionId: string, entryId: string, patch: Partial<EntryData>) => void
  onDeleteEntry: (entryId: string) => void
  onCloseEntryEdit: (save: boolean) => void
  onReorderEntries: (sectionId: string, entryIds: string[]) => void
  onToggleEntryHidden: (entryId: string, hidden: boolean) => void
}

export default function ResumeSidebar({
  sections,
  personal,
  custom,
  editing,
  detailsOpen,
  onDetailsOpenChange,
  onPatchPersonal,
  onToggleSection,
  onDeleteSection,
  onAddEntry,
  onEntryClick,
  onSaveMeta,
  onSectionHeadingPatch,
  onAddSection,
  onUpdateEntry,
  onDeleteEntry,
  onCloseEntryEdit,
  onReorderEntries,
  onToggleEntryHidden,
}: ResumeSidebarProps) {
  const section = editing ? sections.find((s) => s.id === editing.sectionId) : null
  const entry = section?.entries.find((e) => e.id === editing?.entryId)
  const { title } = section && entry ? entryTitleAndPreview(entry.data) : { title: '' }

  return (
    <>
      {editing && section && entry ? (
        <div className="flex shrink-0 flex-col">
          <div className="bg-card flex items-center gap-2 border-b px-3 py-2">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Back to sections"
              onClick={() => onCloseEntryEdit(true)}
            >
              <ArrowLeft className="size-4" />
            </Button>
            <span className="min-w-0 flex-1 truncate text-sm font-semibold">
              {title || section.displayName}
            </span>
            <Button size="sm" onClick={() => onCloseEntryEdit(true)}>
              Save
            </Button>
            <Button variant="outline" size="sm" onClick={() => onCloseEntryEdit(false)}>
              Cancel
            </Button>
          </div>
          <div className="shrink-0 p-3">
            <EntryForm
              key={entry.id}
              entry={entry}
              sectionType={section.sectionType}
              onChange={(u) => onUpdateEntry(section.id, entry.id, u)}
              onDelete={() => onDeleteEntry(entry.id)}
            />
          </div>
        </div>
      ) : (
        <div className="shrink-0 p-3">
          <div className="border-border/70 bg-card mb-3 overflow-hidden rounded-xl border">
            <button
              type="button"
              aria-expanded={detailsOpen}
              className="hover:bg-muted/50 flex w-full items-center gap-2 rounded-xl p-3 text-left transition-colors"
              onClick={() => onDetailsOpenChange(!detailsOpen)}
            >
              <span className="bg-primary/8 text-primary flex size-8 items-center justify-center rounded-lg">
                <UserRound className="size-4" />
              </span>
              <span className="min-w-0 flex-1 truncate text-sm font-semibold">
                Personal details
              </span>
              <ChevronDown
                className={`size-4 transition-transform ${detailsOpen ? 'rotate-180' : ''}`}
              />
            </button>
            {detailsOpen && (
              <div className="border-border/60 border-t p-3">
                <PersonalDetailsForm personal={personal} onChange={onPatchPersonal} />
              </div>
            )}
          </div>
          {(
            ['work', 'education', 'skill', 'project', 'language', 'certificate'] as SectionType[]
          ).some((type) => !sections.some((s) => s.sectionType === type)) && (
            <div className="mb-4">
              <h2 className="text-muted-foreground mb-2 text-[11px] font-medium">
                Recommended sections
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    'work',
                    'education',
                    'skill',
                    'project',
                    'language',
                    'certificate',
                  ] as SectionType[]
                )
                  .filter((type) => !sections.some((s) => s.sectionType === type))
                  .map((type) => {
                    const Icon = SECTION_ICONS[type]
                    return (
                      <Button
                        key={type}
                        type="button"
                        variant="outline"
                        size="xs"
                        className="bg-card"
                        onClick={() => onAddSection(type)}
                      >
                        {Icon && <Icon className="size-3" />}
                        {SECTION_LABELS[type]}
                        <Plus className="size-3" />
                      </Button>
                    )
                  })}
              </div>
            </div>
          )}
          <div className="mb-3 flex items-center justify-between px-1">
            <h2 className="text-muted-foreground text-[11px] font-semibold tracking-widest uppercase">
              Resume sections
            </h2>
            <span className="text-muted-foreground text-xs tabular-nums">{sections.length}</span>
          </div>
          <div className="space-y-3">
            {sections.map((s) => (
              <SectionCard
                key={s.id}
                section={s}
                canDelete={s.sectionType !== 'profile'}
                onToggle={(hidden) => onToggleSection(s.id, hidden)}
                onDelete={() => onDeleteSection(s.id)}
                onAddEntry={() => onAddEntry(s.id)}
                onEntryClick={(entryId) => onEntryClick(s.id, entryId)}
                saveMeta={onSaveMeta}
                onSectionHeadingPatch={onSectionHeadingPatch}
                headingStyle={custom.sectionHeadings?.[s.id]?.style || custom.heading.style}
                showTitle={custom.sectionHeadings?.[s.id]?.showTitle !== false}
                onReorderEntries={onReorderEntries}
                onToggleEntryHidden={onToggleEntryHidden}
              />
            ))}
          </div>
          <div className="pt-3 pb-2">
            <AddSectionInline onAddSection={onAddSection} />
          </div>
        </div>
      )}
    </>
  )
}

function AddSectionInline({ onAddSection }: { onAddSection: (type: SectionType) => void }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button
        variant="outline"
        className="h-11 w-full border-dashed bg-transparent text-xs"
        onClick={() => setOpen(true)}
      >
        <Plus className="size-4" /> Add section
      </Button>
      <AddSectionModal open={open} onOpenChange={setOpen} onAddSection={onAddSection} />
    </>
  )
}
