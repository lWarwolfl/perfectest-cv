'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import {
  AlignLeft,
  ArrowLeft,
  ArrowLeftRight,
  Building2,
  CalendarDays,
  Check,
  ChevronRight,
  PenLine,
  Tag,
  UserRound,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useShareLetter } from '@/features/share/share.hooks'
import { ShareButton } from '@/components/common/share-button'
import {
  useSaveLetterContent,
  useSaveLetterDesign,
  useRenameLetter,
} from '@/features/letter/hooks/letter.hooks'
import { getLetterAction } from '@/server/letter/letter.actions'
import type { LetterContentPatch } from '@/server/letter/letter.actions'
import { QUERY_KEYS } from '@/features/queries/keys'
import { normalizeLetterDesign, type LetterDesign } from '@/features/letter/types'
import type { Customization } from '@/features/resume/types'
import { useAutosaveStore } from '@/stores/use-autosave-store'
import { useAutosave, AutosaveStatus, AutosaveDialog } from '@/components/editor/autosave'
import EditorHeader, { EditorShell } from '@/components/editor/editor-header'
import { ScreenGate } from '@/components/editor/screen-gate'
import { LetterRenderer } from '@/components/cover-letter/letter-renderer'
import LetterDesignSidebar from '@/components/cover-letter/letter-design-sidebar'
import { PageLoader } from '@/components/common/page-loader'
import { HelpFab } from '@/components/editor/help-fab'
import {
  LetterHelpDialog,
  LETTER_HELP_SEEN_KEY,
} from '@/components/cover-letter/letter-help-dialog'
import { Button } from '@/components/ui/button'
import { LabeledInput } from '@/components/ui/labeled'
import { cn } from '@/lib/utils'
import {
  SenderDetailsForm,
  DateForm,
  RecipientDetailsForm,
  SubjectForm,
  SignatureForm,
  BodyForm,
} from '@/components/cover-letter/forms'

type SectionKey = 'sender' | 'date' | 'recipient' | 'subject' | 'body' | 'signature'

const SECTION_TITLES: Record<SectionKey, string> = {
  sender: 'Sender details',
  date: 'Date',
  recipient: 'Recipient details',
  subject: 'Subject',
  body: 'Body',
  signature: 'Signature',
}

const SECTION_ICONS: Record<SectionKey, LucideIcon> = {
  sender: UserRound,
  date: CalendarDays,
  recipient: Building2,
  subject: Tag,
  body: AlignLeft,
  signature: PenLine,
}

function printWithFileName(name: string) {
  const prev = document.title
  document.title = name
  window.print()
  document.title = prev
}

export default function LetterEditorPage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const id = params.id as string
  const { data: letter, isLoading } = useQuery({
    queryKey: [QUERY_KEYS.LETTERS, id],
    queryFn: () => getLetterAction(id),
    enabled: !!id,
  })
  const saveContent = useSaveLetterContent(id)
  const saveDesign = useSaveLetterDesign(id)
  const rename = useRenameLetter()
  const share = useShareLetter()
  const [form, setForm] = useState<LetterContentPatch>({})
  const [design, setDesign] = useState<LetterDesign | null>(null)
  const [tab, setTab] = useState<'content' | 'design'>('content')
  const [activeSection, setActiveSection] = useState<SectionKey | null>(null)
  const [titleDraft, setTitleDraft] = useState('')
  const [helpOpen, setHelpOpen] = useState(false)
  const dirty = useRef(false)

  // First-run help: show after template creation (?first=1) or on the very first visit.
  useEffect(() => {
    const first = searchParams.get('first') === '1'
    let seen = false
    try {
      seen = localStorage.getItem(LETTER_HELP_SEEN_KEY) === '1'
    } catch {
      seen = false
    }
    if (first || !seen) setHelpOpen(true)
    if (first) window.history.replaceState(null, '', `/letters/${id}`)
  }, [])

  useEffect(() => {
    if (letter) {
      setForm({ ...letter })
      setDesign(normalizeLetterDesign(letter.design))
      setTitleDraft(letter.title)
      dirty.current = false
    }
  }, [letter])

  const saveAll = useCallback(async () => {
    if (!dirty.current || !design) return
    if (useAutosaveStore.getState().status === 'saving') return
    if (activeSection) return
    useAutosaveStore.getState().start()
    try {
      await saveContent.mutateAsync(form)
      await saveDesign.mutateAsync(design)
      dirty.current = false
      useAutosaveStore.getState().success()
    } catch {
      useAutosaveStore.getState().failure()
    }
  }, [form, design, activeSection])

  useAutosave(saveAll)

  function markDirty() {
    dirty.current = true
  }

  function patchForm(patch: Partial<LetterContentPatch>) {
    setForm((f) => ({ ...f, ...patch }))
    markDirty()
  }

  function patchCustomization(patch: Partial<Customization>) {
    setDesign((d) =>
      normalizeLetterDesign({
        ...(d || undefined),
        customization: { ...(d?.customization || ({} as Customization)), ...patch },
      })
    )
    markDirty()
  }

  function patchDesign(patch: Partial<LetterDesign>) {
    setDesign((d) => normalizeLetterDesign({ ...(d || undefined), ...patch }))
    markDirty()
  }

  function closeSection(save: boolean) {
    if (!save && letter) {
      setForm({ ...letter })
    }
    if (save) saveContent.mutate(form)
    setActiveSection(null)
  }

  const today = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  const sections: { key: SectionKey; badge?: string; preview: string; done: boolean }[] = [
    {
      key: 'sender',
      badge: form.senderPhotoImageId ? 'With photo' : undefined,
      done: Boolean(form.senderName || form.senderJobTitle),
      preview: [form.senderName, form.senderJobTitle].filter(Boolean).join(' • ') || 'Not added',
    },
    {
      key: 'date',
      done: true,
      preview: form.dateMode === 'custom' ? form.dateCustom || 'Not added' : today,
    },
    {
      key: 'recipient',
      done: Boolean(form.recipientName || form.recipientCompany),
      preview:
        [form.recipientName, form.recipientCompany].filter(Boolean).join(' • ') || 'Not added',
    },
    {
      key: 'subject',
      done: Boolean(form.subject),
      preview: form.subject || 'Not added',
    },
    {
      key: 'body',
      badge: `${(form.body || '').split(/\s+/).filter(Boolean).length} words`,
      done: Boolean(form.body),
      preview:
        (form.body || '')
          .replace(/<[^>]*>/g, ' ')
          .trim()
          .slice(0, 80) || 'Not added',
    },
    {
      key: 'signature',
      done: Boolean(form.signatureName || form.senderName),
      preview: form.signatureName || form.senderName || 'Not added',
    },
  ]

  const filled = sections.filter((s) => s.done).length
  const ActiveIcon = activeSection ? SECTION_ICONS[activeSection] : null

  function handlePrint() {
    const name =
      (design?.customization.fileName || letter?.title || 'cover-letter')
        .replace(/\.pdf$/i, '')
        .trim() || 'cover-letter'
    printWithFileName(name)
  }

  if (isLoading || !design) {
    return (
      <EditorShell
        header={
          <EditorHeader
            overviewHref="/letters"
            activeTab={tab}
            onTabChange={setTab}
            onDownload={() => {}}
          />
        }
        sidebar={<div />}
        preview={<PageLoader />}
      />
    )
  }

  return (
    <>
      <ScreenGate overviewHref="/letters" onDownload={handlePrint} />
      <EditorShell
        header={
          <EditorHeader
            overviewHref="/letters"
            activeTab={tab}
            onTabChange={(t) => {
              setTab(t)
              setActiveSection(null)
            }}
            onDownload={handlePrint}
            saveStatus={<AutosaveStatus />}
            share={
              <ShareButton
                className="h-8 text-sm"
                live={letter?.webResumeLive ?? false}
                kind="letter"
                pending={share.isPending}
                onToggle={(live) => share.mutateAsync({ id, live })}
              />
            }
          />
        }
        sidebar={
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="bg-background flex shrink-0 items-center gap-2 border-b px-3 py-2.5">
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() =>
                  activeSection
                    ? closeSection(false)
                    : setTab(tab === 'content' ? 'design' : 'content')
                }
                aria-label={
                  activeSection
                    ? 'Back to all blocks'
                    : tab === 'content'
                      ? 'Switch to design settings'
                      : 'Switch to content'
                }
                title={
                  activeSection
                    ? 'Back — unsaved changes in this block are discarded'
                    : tab === 'content'
                      ? 'Design settings'
                      : 'Content'
                }
              >
                {activeSection ? (
                  <ArrowLeft className="size-4" />
                ) : (
                  <ArrowLeftRight className="size-4" />
                )}
              </Button>
              <div className="min-w-0 flex-1">
                <LabeledInput
                  label="Letter title"
                  hideLabel
                  value={titleDraft}
                  onChange={(e) => setTitleDraft(e.target.value)}
                  className="h-8 text-sm font-medium"
                  placeholder="Letter title"
                />
              </div>
              <Button
                size="sm"
                disabled={!titleDraft.trim() || titleDraft === (letter?.title || '')}
                onClick={() => {
                  if (titleDraft.trim()) rename.mutate({ id, title: titleDraft.trim() })
                }}
              >
                Save
              </Button>
            </div>
            {tab === 'content' ? (
              activeSection ? (
                <div className="flex min-h-0 flex-1 flex-col">
                  <div className="bg-background flex shrink-0 items-center gap-2 border-b px-3 py-2.5">
                    {ActiveIcon && <ActiveIcon className="text-muted-foreground size-4 shrink-0" />}
                    <span className="min-w-0 flex-1 truncate text-sm font-semibold">
                      {SECTION_TITLES[activeSection]}
                    </span>
                    <Button variant="outline" size="sm" onClick={() => closeSection(false)}>
                      Cancel
                    </Button>
                    <Button size="sm" onClick={() => closeSection(true)}>
                      Save
                    </Button>
                  </div>
                  <div className="min-h-0 flex-1 overflow-y-auto p-3">
                    {activeSection === 'sender' && (
                      <SenderDetailsForm
                        value={form}
                        onChange={patchForm}
                        hiddenDetails={design.hiddenSenderDetails || []}
                        onHiddenToggle={(key, hid) => {
                          const cur = design.hiddenSenderDetails || []
                          setDesign((d) =>
                            normalizeLetterDesign({
                              ...(d || undefined),
                              hiddenSenderDetails: hid
                                ? [...cur, key]
                                : cur.filter((k) => k !== key),
                            })
                          )
                          markDirty()
                        }}
                      />
                    )}
                    {activeSection === 'date' && <DateForm value={form} onChange={patchForm} />}
                    {activeSection === 'recipient' && (
                      <RecipientDetailsForm value={form} onChange={patchForm} />
                    )}
                    {activeSection === 'subject' && (
                      <SubjectForm value={form} onChange={patchForm} />
                    )}
                    {activeSection === 'body' && <BodyForm value={form} onChange={patchForm} />}
                    {activeSection === 'signature' && (
                      <SignatureForm value={form} onChange={patchForm} />
                    )}
                  </div>
                </div>
              ) : (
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
                      {sections.map((s) => {
                        const Icon = SECTION_ICONS[s.key]
                        return (
                          <li key={s.key}>
                            <button
                              type="button"
                              onClick={() => setActiveSection(s.key)}
                              className="group border-border bg-card hover:border-primary/40 hover:bg-muted/40 flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-2xl border p-3.5 text-left shadow-xs transition-colors"
                            >
                              <span className="bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary flex size-9 shrink-0 items-center justify-center rounded-xl transition-colors">
                                <Icon className="size-4" />
                              </span>
                              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                                <span className="flex items-center gap-2">
                                  <span className="text-foreground text-sm font-semibold">
                                    {SECTION_TITLES[s.key]}
                                  </span>
                                  {s.badge && (
                                    <span className="bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-[11px] font-medium">
                                      {s.badge}
                                    </span>
                                  )}
                                  {s.done ? (
                                    <Check className="text-primary ml-auto size-3.5 shrink-0" />
                                  ) : null}
                                  <span className="sr-only">
                                    {s.done ? 'Ready' : 'Not added yet'}
                                  </span>
                                </span>
                                <span
                                  className={cn(
                                    'line-clamp-1 text-xs',
                                    s.done
                                      ? 'text-muted-foreground'
                                      : 'text-muted-foreground/60 italic'
                                  )}
                                >
                                  {s.preview}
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
            ) : (
              <LetterDesignSidebar
                letterId={id}
                design={design}
                patchCustomization={patchCustomization}
                onPatchDesign={patchDesign}
                onCopyDetails={patchForm}
              />
            )}
          </div>
        }
        preview={
          <div className="preview-light">
            <LetterRenderer form={form} design={design} />
          </div>
        }
      />
      <LetterHelpDialog open={helpOpen} onOpenChange={setHelpOpen} />
      <HelpFab onClick={() => setHelpOpen(true)} label="How to write your cover letter" />
      <AutosaveDialog />
    </>
  )
}
