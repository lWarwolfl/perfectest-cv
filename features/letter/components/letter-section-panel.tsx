'use client'

import { Button } from '@/components/ui/button'
import {
  BodyForm,
  DateForm,
  RecipientDetailsForm,
  SenderDetailsForm,
  SignatureForm,
  SubjectForm,
} from '@/features/letter/components/forms'
import { SECTION_ICONS, SECTION_TITLES, type SectionKey } from '@/features/letter/components/letter-blocks'
import type { LetterContentPatch } from '@/server/letter/letter.actions'

export function LetterSectionPanel({
  section,
  form,
  hiddenSenderDetails,
  onChange,
  onHiddenToggle,
  onCancel,
  onSave,
}: {
  section: SectionKey
  form: LetterContentPatch
  hiddenSenderDetails: string[]
  onChange: (patch: Partial<LetterContentPatch>) => void
  onHiddenToggle: (key: string, hidden: boolean) => void
  onCancel: () => void
  onSave: () => void
}) {
  const Icon = SECTION_ICONS[section]

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="bg-background flex shrink-0 items-center gap-2 border-b px-3 py-2.5">
        <Icon className="text-muted-foreground size-4 shrink-0" />
        <span className="min-w-0 flex-1 truncate text-sm font-semibold">{SECTION_TITLES[section]}</span>
        <Button variant="outline" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button size="sm" onClick={onSave}>
          Save
        </Button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        {section === 'sender' && (
          <SenderDetailsForm
            value={form}
            onChange={onChange}
            hiddenDetails={hiddenSenderDetails}
            onHiddenToggle={onHiddenToggle}
          />
        )}
        {section === 'date' && <DateForm value={form} onChange={onChange} />}
        {section === 'recipient' && <RecipientDetailsForm value={form} onChange={onChange} />}
        {section === 'subject' && <SubjectForm value={form} onChange={onChange} />}
        {section === 'body' && <BodyForm value={form} onChange={onChange} />}
        {section === 'signature' && <SignatureForm value={form} onChange={onChange} />}
      </div>
    </div>
  )
}
