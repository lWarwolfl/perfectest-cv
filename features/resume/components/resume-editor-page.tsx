'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/features/queries/keys'
import { useShareResume } from '@/features/share/share.hooks'
import { ShareButton } from '@/components/common/share-button'
import {
  useResumeDocument,
  useSaveResumePersonalDetails,
  useSaveResumeCustomization,
  useUpdateEntryData,
} from '@/features/resume/hooks/resume.hooks'
import { ResumeRenderer } from '@/features/resume/components/resume-renderer'
import {
  EMPTY_PERSONAL_DETAILS,
  DEFAULT_CUSTOMIZATION,
  SECTION_LABELS,
  SECTION_ICONS,
  defaultEntryData,
} from '@/features/resume/defaults'
import { normalizeCustomization, sameCustomization } from '@/features/resume/customization'
import type {
  PersonalDetails,
  Customization,
  EntryData,
  HeadingStyle,
  SectionType,
  TSection,
  TEntry,
} from '@/features/resume/types'
import { LabeledInput } from '@/components/ui/labeled'
import EditorHeader, { EditorShell, EditorTabs } from '@/components/editor/editor-header'
import { DocumentPreview } from '@/components/editor/document-preview'
import { ScreenGate } from '@/components/editor/screen-gate'
import { PageLoader } from '@/components/common/page-loader'
import ResumeSidebar from '@/components/editor/resume/resume-sidebar'
import { entryTitleAndPreview } from '@/components/editor/resume/section-card'
import { ConfirmDialog } from '@/components/common/confirm-dialog'
import { HelpFab } from '@/components/editor/help-fab'
import {
  ResumeHelpDialog,
  RESUME_HELP_SEEN_KEY,
} from '@/components/editor/resume/resume-help-dialog'
import { useResumeStyleStore } from '@/stores/use-resume-style-store'
import { useAutosaveStore } from '@/stores/use-autosave-store'
import { useAutosave, AutosaveStatus, AutosaveDialog } from '@/components/editor/autosave'
import {
  saveSectionDraftAction,
  saveEntryDraftAction,
  deleteSectionAction,
  deleteEntryAction,
  renameResumeAction,
  saveSectionMetaAction,
  updateEntryMetaAction,
  reorderSectionsAction,
  reorderEntriesAction,
} from '@/server/resume/resume.actions'
import StyleSettings from '@/components/editor/customize/style-settings'

function printWithFileName(name: string) {
  const prev = document.title
  document.title = name
  window.print()
  document.title = prev
}

export default function ResumeEditorPage() {
  const queryClient = useQueryClient()
  const params = useParams()
  const searchParams = useSearchParams()
  const id = params.id as string
  const { data: doc, isLoading } = useResumeDocument(id)
  const savePersonal = useSaveResumePersonalDetails()
  const saveCustom = useSaveResumeCustomization()
  const updateData = useUpdateEntryData(id)
  const share = useShareResume()

  const [sections, setSections] = useState<import('@/features/resume/types').TSection[]>([])
  const [personal, setPersonal] = useState<PersonalDetails>(EMPTY_PERSONAL_DETAILS)
  const [custom, setCustom] = useState<Customization>(DEFAULT_CUSTOMIZATION)
  const [editing, setEditing] = useState<{ sectionId: string; entryId: string } | null>(null)
  const hydrateStyle = useResumeStyleStore((s) => s.hydrate)
  const [tab, setTab] = useState<'content' | 'design'>('content')
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [titleDraft, setTitleDraft] = useState('')
  const [confirmDelete, setConfirmDelete] = useState<{
    kind: 'section' | 'entry'
    id: string
    title: string
  } | null>(null)
  const [helpOpen, setHelpOpen] = useState(false)

  // First-run help: show after template creation (?first=1) or on the very first visit.
  useEffect(() => {
    const first = searchParams.get('first') === '1'
    let seen = false
    try {
      seen = localStorage.getItem(RESUME_HELP_SEEN_KEY) === '1'
    } catch {
      seen = false
    }
    if (first || !seen) setHelpOpen(true)
    if (first) window.history.replaceState(null, '', `/resumes/${id}`)
  }, [])
  const profileQueued = useRef(false)
  const pendingSaves = useRef(new Map<string, () => Promise<unknown>>())
  const revision = useRef(0)
  const dirty = useRef(false)
  const personalDirty = useRef(false)
  const customDirty = useRef(false)
  const entriesDirty = useRef(false)

  useEffect(() => {
    if (doc && useAutosaveStore.getState().status !== 'saving') {
      const next = [...(doc.sections || [])].sort((a, b) => a.order - b.order)
      setSections((prev) => {
        const merged = next
          .filter((section) => !pendingSaves.current.has(`delete:section:${section.id}`))
          .map((section) => {
            const local = prev.find((s) => s.id === section.id)
            if (!local) return section
            const entries = section.entries
              .filter((entry) => !pendingSaves.current.has(`delete:entry:${entry.id}`))
              .map((entry) => {
                const localEntry = local.entries.find((e) => e.id === entry.id)
                if (!localEntry) return entry
                return {
                  ...entry,
                  ...(localEntry._dirty ? { data: localEntry.data, _dirty: true } : {}),
                  ...(pendingSaves.current.has(`entry:${entry.id}:hidden`)
                    ? { hidden: localEntry.hidden }
                    : {}),
                }
              })
            entries.push(
              ...local.entries.filter(
                (entry) =>
                  pendingSaves.current.has(`create:entry:${entry.id}`) &&
                  !entries.some((e) => e.id === entry.id)
              )
            )
            if (pendingSaves.current.has(`entries:${section.id}:order`)) {
              entries.sort(
                (a, b) =>
                  local.entries.findIndex((e) => e.id === a.id) -
                  local.entries.findIndex((e) => e.id === b.id)
              )
            }
            return {
              ...section,
              entries,
              ...(pendingSaves.current.has(`section:${section.id}:hidden`)
                ? { hidden: local.hidden }
                : {}),
              ...(pendingSaves.current.has(`section:${section.id}:displayName`)
                ? { displayName: local.displayName }
                : {}),
            }
          })
        merged.push(
          ...prev.filter(
            (section) =>
              pendingSaves.current.has(`create:section:${section.id}`) &&
              !merged.some((s) => s.id === section.id)
          )
        )
        if (pendingSaves.current.has('sections:order')) {
          merged.sort(
            (a, b) => prev.findIndex((s) => s.id === a.id) - prev.findIndex((s) => s.id === b.id)
          )
        }
        return merged
      })
      if (!personalDirty.current)
        setPersonal({ ...EMPTY_PERSONAL_DETAILS, ...doc.resume.personalDetails })
      const merged = normalizeCustomization(doc.resume.customization)
      const draft = useResumeStyleStore.getState()
      const recovered = normalizeCustomization(draft.customization)
      const hasDraft = draft.resumeId === id && !sameCustomization(recovered, merged)
      const initial = hasDraft ? recovered : merged
      setCustom(initial)
      if (hasDraft || !sameCustomization(initial, doc.resume.customization)) {
        customDirty.current = true
        dirty.current = true
      }
      hydrateStyle(id, initial)
      if (!pendingSaves.current.has('title')) setTitleDraft(doc.resume.title)
      // Profile section is mandatory: auto-create it if missing, and keep exactly one entry.
      if (!next.some((s) => s.sectionType === 'profile') && !profileQueued.current) {
        profileQueued.current = true
        addLocalSection('profile')
      }
    }
  }, [doc])

  const saveAll = useCallback(async () => {
    if (!dirty.current) return
    if (useAutosaveStore.getState().status === 'saving') return
    if (editing && !personalDirty.current && !customDirty.current && !pendingSaves.current.size)
      return
    const savingRevision = revision.current
    useAutosaveStore.getState().start()
    try {
      // mutateAsync (not mutate) so failures reject here — mutate() swallows
      // errors into onError toasts and we'd mark the doc saved when it isn't.
      if (personalDirty.current) {
        await savePersonal.mutateAsync({ id, personalDetails: personal })
      }
      if (customDirty.current) {
        await saveCustom.mutateAsync({ id, customization: custom })
      }
      for (const [key, save] of [...pendingSaves.current].sort(
        ([a], [b]) => Number(b.startsWith('create:')) - Number(a.startsWith('create:'))
      )) {
        await save()
        if (pendingSaves.current.get(key) === save) pendingSaves.current.delete(key)
      }
      if (revision.current !== savingRevision) {
        useAutosaveStore.getState().success()
        return
      }
      if (editing) {
        personalDirty.current = false
        customDirty.current = false
        dirty.current = true
        useAutosaveStore.getState().success()
        return
      }
      if (entriesDirty.current) {
        for (const s of sections) {
          for (const e of s.entries) {
            if (e._dirty) await updateData.mutateAsync({ entryId: e.id, data: e.data })
          }
        }
      }
      if (revision.current !== savingRevision) {
        useAutosaveStore.getState().success()
        return
      }
      dirty.current = false
      personalDirty.current = false
      customDirty.current = false
      entriesDirty.current = false
      useResumeStyleStore.getState().clear()
      setSections((prev) =>
        prev.map((s) => ({ ...s, entries: s.entries.map((e) => ({ ...e, _dirty: false })) }))
      )
      useAutosaveStore.getState().success()
      void queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.RESUMES] })
    } catch {
      useAutosaveStore.getState().failure()
    }
  }, [id, personal, custom, sections, editing])

  useAutosave(saveAll)

  function markDirty() {
    revision.current += 1
    dirty.current = true
  }

  function queueSave(key: string, save: () => Promise<unknown>) {
    pendingSaves.current.set(key, save)
    markDirty()
  }

  function draftEntry(sectionId: string, type: SectionType, order: number): TEntry {
    return {
      id: crypto.randomUUID(),
      sectionId,
      order,
      hidden: false,
      data: defaultEntryData(type),
      createdAt: new Date(),
      updatedAt: new Date(),
    }
  }

  function addLocalSection(type: SectionType) {
    const sectionId = crypto.randomUUID()
    const entry = draftEntry(sectionId, type, 0)
    const section: TSection = {
      id: sectionId,
      resumeId: id,
      order: sections.length,
      sectionType: type,
      displayName: SECTION_LABELS[type],
      iconKey: SECTION_ICONS[type],
      hidden: false,
      createdAt: new Date(),
      updatedAt: new Date(),
      entries: [entry],
    }
    setSections((prev) => [...prev, section])
    queueSave(`create:section:${sectionId}`, () => saveSectionDraftAction(id, section, entry.id))
  }

  function addLocalEntry(sectionId: string) {
    const section = sections.find((s) => s.id === sectionId)
    if (!section) return
    const entry = draftEntry(sectionId, section.sectionType, section.entries.length)
    setSections((prev) =>
      prev.map((s) => (s.id === sectionId ? { ...s, entries: [...s.entries, entry] } : s))
    )
    queueSave(`create:entry:${entry.id}`, () => saveEntryDraftAction(sectionId, entry))
  }

  function patchSectionMeta(sectionId: string, patch: { hidden?: boolean; displayName?: string }) {
    setSections((prev) => prev.map((s) => (s.id === sectionId ? { ...s, ...patch } : s)))
    for (const [field, value] of Object.entries(patch)) {
      queueSave(`section:${sectionId}:${field}`, () =>
        saveSectionMetaAction(sectionId, { [field]: value })
      )
    }
  }

  function mutateData(sectionId: string, entryId: string, patch: Partial<EntryData>) {
    setSections((prev) =>
      prev.map((s) => {
        if (s.id !== sectionId) return s
        return {
          ...s,
          entries: s.entries.map((e) => {
            if (e.id !== entryId) return e
            return { ...e, _dirty: true, data: { ...e.data, ...patch } as EntryData }
          }),
        }
      })
    )
    markDirty()
    entriesDirty.current = true
  }

  function patchPersonal(patch: Partial<PersonalDetails>) {
    setPersonal((p) => ({ ...p, ...patch }))
    markDirty()
    personalDirty.current = true
  }

  function patchSectionHeading(
    sectionId: string,
    patch: { style?: HeadingStyle; showTitle?: boolean }
  ) {
    const next: Customization = {
      ...custom,
      sectionHeadings: {
        ...custom.sectionHeadings,
        [sectionId]: { ...custom.sectionHeadings?.[sectionId], ...patch },
      },
    }
    setCustom(next)
    hydrateStyle(id, next)
    markDirty()
    customDirty.current = true
  }

  function toggleEntryHidden(entryId: string, hidden: boolean) {
    setSections((prev) =>
      prev.map((s) => ({
        ...s,
        entries: s.entries.map((e) => (e.id === entryId ? { ...e, hidden } : e)),
      }))
    )
    queueSave(`entry:${entryId}:hidden`, () => updateEntryMetaAction(entryId, { hidden }))
  }

  function closeEntryEdit(save: boolean) {
    if (save) {
      dirty.current = true
      const editingEntry = sections
        .find((s) => s.id === editing?.sectionId)
        ?.entries.find((e) => e.id === editing?.entryId)
      if (editingEntry?._dirty) {
        entriesDirty.current = true
      }
    } else if (doc) {
      const original = doc.sections
        .find((s) => s.id === editing?.sectionId)
        ?.entries.find((e) => e.id === editing?.entryId)
      if (original) {
        setSections((prev) =>
          prev.map((s) => ({
            ...s,
            entries: s.entries.map((e) =>
              e.id === original.id ? { ...e, data: original.data, _dirty: false } : e
            ),
          }))
        )
      }
    }
    setEditing(null)
  }

  function handlePrint() {
    const name =
      (custom.fileName || doc?.resume.title || 'resume').replace(/\.pdf$/i, '').trim() || 'resume'
    printWithFileName(name)
  }

  const resume = doc?.resume

  if (isLoading) {
    return (
      <EditorShell
        header={<EditorHeader overviewHref="/resumes" onDownload={() => {}} />}
        sidebar={<div />}
        preview={<PageLoader />}
      />
    )
  }

  return (
    <>
      <ScreenGate overviewHref="/resumes" onDownload={handlePrint} />
      <EditorShell
        header={
          <EditorHeader
            overviewHref="/resumes"
            onDownload={handlePrint}
            saveStatus={<AutosaveStatus />}
            share={
              <ShareButton
                className="h-8 text-sm"
                live={resume?.webResumeLive ?? false}
                kind="resume"
                pending={share.isPending}
                onToggle={(live) => share.mutateAsync({ id, live })}
              />
            }
          />
        }
        sidebar={
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
            <div className="bg-card flex shrink-0 items-center gap-2 px-3 pt-3 pb-2">
              <div className="min-w-0 flex-1">
                <LabeledInput
                  label="Document title"
                  labelClassName="text-muted-foreground text-[11px] font-medium"
                  value={titleDraft}
                  onChange={(e) => {
                    const title = e.target.value
                    setTitleDraft(title)
                    if (title.trim()) queueSave('title', () => renameResumeAction(id, title.trim()))
                    else pendingSaves.current.delete('title')
                  }}
                  className="h-10 text-sm font-semibold"
                  placeholder="Resume title"
                />
              </div>
            </div>
            <EditorTabs value={tab} onChange={setTab} />
            {tab === 'content' ? (
              <ResumeSidebar
                sections={sections}
                personal={personal}
                custom={custom}
                editing={editing}
                detailsOpen={detailsOpen}
                onDetailsOpenChange={setDetailsOpen}
                onPatchPersonal={patchPersonal}
                onToggleSection={(sectionId, hidden) => {
                  patchSectionMeta(sectionId, { hidden })
                }}
                onDeleteSection={(sectionId) => {
                  const s = sections.find((sec) => sec.id === sectionId)
                  setConfirmDelete({
                    kind: 'section',
                    id: sectionId,
                    title: s?.displayName || 'this section',
                  })
                }}
                onAddEntry={addLocalEntry}
                onEntryClick={(sectionId, entryId) => setEditing({ sectionId, entryId })}
                onSaveMeta={patchSectionMeta}
                onSectionHeadingPatch={patchSectionHeading}
                onAddSection={addLocalSection}
                onUpdateEntry={mutateData}
                onDeleteEntry={(entryId) => {
                  const owner = sections.find((s) => s.entries.some((e) => e.id === entryId))
                  const found = owner?.entries.find((e) => e.id === entryId)
                  const { title } = found
                    ? entryTitleAndPreview(found.data)
                    : { title: '' as string }
                  setConfirmDelete({
                    kind: 'entry',
                    id: entryId,
                    title: title || owner?.displayName || 'this entry',
                  })
                }}
                onCloseEntryEdit={closeEntryEdit}
                onToggleEntryHidden={toggleEntryHidden}
                onReorderEntries={(sectionId, entryIds) => {
                  setSections((prev) =>
                    prev.map((s) => {
                      if (s.id !== sectionId) return s
                      const byId = new Map(s.entries.map((e) => [e.id, e]))
                      return {
                        ...s,
                        entries: entryIds.map((eid) => byId.get(eid)!).filter(Boolean),
                      }
                    })
                  )
                  queueSave(`entries:${sectionId}:order`, () =>
                    reorderEntriesAction(sectionId, entryIds)
                  )
                }}
              />
            ) : (
              <div className="shrink-0">
                <StyleSettings
                  sections={sections}
                  onChange={(next: Customization) => {
                    const merged = { ...custom, ...next }
                    setCustom(merged)
                    hydrateStyle(id, merged)
                    markDirty()
                    customDirty.current = true
                  }}
                  onReorderSections={(ids) => {
                    const byId = new Map(sections.map((s) => [s.id, s]))
                    const next = ids
                      .map((sid, i) => {
                        const s = byId.get(sid)
                        return s ? { ...s, order: i } : null
                      })
                      .filter(Boolean) as import('@/features/resume/types').TSection[]
                    setSections(next)
                    queueSave('sections:order', () => reorderSectionsAction(id, ids))
                  }}
                  onToggleSection={(sectionId, hidden) => {
                    patchSectionMeta(sectionId, { hidden })
                  }}
                />
              </div>
            )}
          </div>
        }
        preview={
          <DocumentPreview title={titleDraft} pageFormat={custom.regional?.pageFormat}>
            {(zoom) => (
              <ResumeRenderer
                zoom={zoom}
                personalDetails={personal}
                sections={sections}
                customization={custom}
              />
            )}
          </DocumentPreview>
        }
      />
      <ConfirmDialog
        open={!!confirmDelete}
        onOpenChange={(open) => !open && setConfirmDelete(null)}
        title={
          confirmDelete?.kind === 'section'
            ? `Delete "${confirmDelete.title}" section?`
            : `Delete "${confirmDelete?.title}"?`
        }
        description={
          confirmDelete?.kind === 'section'
            ? 'This permanently removes the section and all its entries. This cannot be undone.'
            : 'This permanently removes the entry. This cannot be undone.'
        }
        confirmLabel="Delete"
        destructive
        onConfirm={() => {
          if (!confirmDelete) return
          const deletedId = confirmDelete.id
          if (confirmDelete.kind === 'section') {
            setSections((prev) => prev.filter((s) => s.id !== deletedId))
            queueSave(`delete:section:${deletedId}`, () => deleteSectionAction(deletedId))
          } else {
            if (editing?.entryId === confirmDelete.id) setEditing(null)
            setSections((prev) =>
              prev.map((s) => ({ ...s, entries: s.entries.filter((e) => e.id !== deletedId) }))
            )
            queueSave(`delete:entry:${deletedId}`, () => deleteEntryAction(deletedId))
          }
          setConfirmDelete(null)
        }}
      />
      <ResumeHelpDialog open={helpOpen} onOpenChange={setHelpOpen} />
      <HelpFab onClick={() => setHelpOpen(true)} label="How to build your resume" />
      <AutosaveDialog />
    </>
  )
}
