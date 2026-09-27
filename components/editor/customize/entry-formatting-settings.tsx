'use client'

import { List, FileText } from 'lucide-react'
import { CustomizeCard } from './customize-tab-layout'
import StepperSlider from './stepper-slider'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import type { Customization } from '@/features/resume/types'

interface EntryFormattingSettingsProps {
  customization: Customization
  onEntryLayoutPatch: (patch: Partial<Customization['entryLayout']>) => void
  onRegionalPatch: (patch: Partial<Customization['regional']>) => void
  onFileNameChange: (fileName: string) => void
}

export default function EntryFormattingSettings({
  customization,
  onEntryLayoutPatch,
  onRegionalPatch,
  onFileNameChange,
}: EntryFormattingSettingsProps) {
  const entry = customization.entryLayout
  return (
    <CustomizeCard
      title="Dates & Download"
      icon={List}
      description="Where dates and locations sit on each entry, and the downloaded file name."
    >
      <div className="space-y-2">
        <Label>Date format</Label>
        <Select
          value={customization.regional.dateDisplay}
          onValueChange={(v) => onRegionalPatch({ dateDisplay: v || 'MM/YYYY' })}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="MM/YYYY">MM/YYYY (04/2026)</SelectItem>
            <SelectItem value="MMM YYYY">MMM YYYY (Apr 2026)</SelectItem>
            <SelectItem value="YYYY">YYYY (2026)</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label>Date position</Label>
        <Select
          value={customization.entryLayout.displayMode}
          onValueChange={(v) =>
            onEntryLayoutPatch({ displayMode: v as Customization['entryLayout']['displayMode'] })
          }
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="dateLocationRight">Right aligned on title line</SelectItem>
            <SelectItem value="dateLocationLeft">Left of title</SelectItem>
            <SelectItem value="fullWidth">Full width line</SelectItem>
            <SelectItem value="dateContentLocation">Inline with content</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label className="flex items-center gap-1.5">
          <FileText className="size-3.5" /> Download file name
        </Label>
        <Input
          value={customization.fileName || ''}
          onChange={(e) => onFileNameChange(e.target.value)}
          placeholder="Resume.pdf"
        />
      </div>
      {entry.displayMode === 'dateLocationLeft' && (
        <>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-foreground text-sm font-bold">Date column width</Label>
              <span className="text-foreground text-sm font-semibold">{entry.metaWidth ?? 34}%</span>
            </div>
            <StepperSlider
              min={15}
              max={50}
              step={1}
              value={entry.metaWidth ?? 34}
              onChange={(v) => onEntryLayoutPatch({ metaWidth: v })}
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-foreground text-sm font-bold">Gap to content</Label>
              <span className="text-foreground text-sm font-semibold">{entry.metaGap ?? 10}px</span>
            </div>
            <StepperSlider
              min={0}
              max={40}
              step={1}
              value={entry.metaGap ?? 10}
              onChange={(v) => onEntryLayoutPatch({ metaGap: v })}
            />
          </div>
        </>
      )}
    </CustomizeCard>
  )
}
