'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, ArrowLeftRight } from 'lucide-react'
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
import { DocumentPreview } from '@/components/editor/document-preview'
import { ScreenGate } from '@/components/editor/screen-gate'
import { LetterRenderer } from '@/features/letter/components/letter-renderer'
import LetterDesignSidebar from '@/features/letter/components/letter-design-sidebar'
import { PageLoader } from '@/components/common/page-loader'
import { HelpFab } from '@/components/editor/help-fab'
import {
  LetterHelpDialog,
  LETTER_HELP_SEEN_KEY,
} from '@/features/letter/components/letter-help-dialog'
import { Button } from '@/components/ui/button'
import { LabeledInput } from '@/components/ui/labeled'
import {
  LetterBlocks,
  type LetterBlockItem,
  type SectionKey,
} from '@/features/letter/components/letter-blocks'
import { LetterSectionPanel } from '@/features/letter/components/letter-section-panel'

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

  const sections: LetterBlockItem[] = [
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
                <LetterSectionPanel
                  section={activeSection}
                  form={form}
                  hiddenSenderDetails={design.hiddenSenderDetails || []}
                  onChange={patchForm}
                  onHiddenToggle={(key, hid) => {
                    const cur = design.hiddenSenderDetails || []
                    setDesign((d) =>
                      normalizeLetterDesign({
                        ...(d || undefined),
                        hiddenSenderDetails: hid ? [...cur, key] : cur.filter((k) => k !== key),
                      })
                    )
                    markDirty()
                  }}
                  onCancel={() => closeSection(false)}
                  onSave={() => closeSection(true)}
                />
              ) : (
                <LetterBlocks sections={sections} onOpen={setActiveSection} />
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
          <DocumentPreview
            title={titleDraft}
            pageFormat={design.customization.regional?.pageFormat}
          >
            {(zoom) => <LetterRenderer zoom={zoom} form={form} design={design} />}
          </DocumentPreview>
        }
      />
      <LetterHelpDialog open={helpOpen} onOpenChange={setHelpOpen} />
      <HelpFab onClick={() => setHelpOpen(true)} label="How to write your cover letter" />
      <AutosaveDialog />
    </>
  )
}
