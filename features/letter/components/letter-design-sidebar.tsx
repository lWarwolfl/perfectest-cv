'use client'

import { useEffect, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { CalendarDays, Copy, FileText, RotateCcw } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useCopyResumeDesign, useCopyResumeDetails } from '@/features/letter/hooks/letter.hooks'
import { QUERY_KEYS } from '@/features/queries/keys'
import type { LetterDesign } from '@/features/letter/types'
import { DEFAULT_CUSTOMIZATION } from '@/features/resume/defaults'
import { ConfirmDialog } from '@/components/common/confirm-dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import TypographySettings from '@/components/editor/customize/typography-settings'
import ColorThemeSettings from '@/components/editor/customize/color-theme-settings'
import PageFrameSettings from '@/components/editor/customize/page-frame-settings'
import { customizationColors } from '@/features/resume/customization'
import HeaderControls, { LinkStylingSettings } from '@/components/editor/customize/header-controls'
import PageSpacingSettings from '@/components/editor/customize/page-spacing-settings'
import CustomizeTabLayout, {
  CustomizeCard,
} from '@/components/editor/customize/customize-tab-layout'
import type { Customization } from '@/features/resume/types'
import type { LetterContentPatch } from '@/server/letter/letter.actions'
import type { TListResumesAction } from '@/server/resume/resume.actions'
import { listResumesAction } from '@/server/resume/resume.actions'

interface LetterDesignSidebarProps {
  letterId: string
  design: LetterDesign
  patchCustomization: (patch: Partial<Customization>) => void
  onPatchDesign: (patch: Partial<LetterDesign>) => void
  onCopyDetails: (patch: Partial<LetterContentPatch>) => void
}

const SECTIONS = [
  { id: 'presets', label: 'Presets' },
  { id: 'typography', label: 'Typography' },
  { id: 'layout', label: 'Layout' },
  { id: 'colors', label: 'Colors' },
  { id: 'export', label: 'Export' },
] as const

function DesignSection({
  id,
  label,
  children,
}: {
  id: string
  label: string
  children: React.ReactNode
}) {
  return (
    <section aria-labelledby={`design-${id}`} className="space-y-4">
      <h3
        id={`design-${id}`}
        className="text-muted-foreground scroll-mt-14 px-1 text-[11px] font-semibold tracking-wider uppercase"
      >
        {label}
      </h3>
      {children}
    </section>
  )
}

export default function LetterDesignSidebar({
  letterId,
  design,
  patchCustomization,
  onPatchDesign,
  onCopyDetails,
}: LetterDesignSidebarProps) {
  const qc = useQueryClient()
  const { data: resumes } = useQuery<TListResumesAction>({
    queryKey: [QUERY_KEYS.RESUMES],
    queryFn: listResumesAction,
  })
  const copyDesign = useCopyResumeDesign()
  const copyDetails = useCopyResumeDetails(letterId)
  const [syncResumeId, setSyncResumeId] = useState('')
  const [resetOpen, setResetOpen] = useState(false)

  useEffect(() => {
    if (!syncResumeId && resumes?.length) setSyncResumeId(resumes[0].id)
  }, [resumes, syncResumeId])

  function handleCopyResumeDesign() {
    const target = resumes?.find((r) => r.id === syncResumeId) || resumes?.[0]
    if (!target) {
      toast.error('Create a resume first')
      return
    }
    copyDesign.mutate({ letterId, resumeId: target.id })
    qc.invalidateQueries({ queryKey: [QUERY_KEYS.LETTERS, letterId] })
  }

  function handleCopyResumeDetails() {
    const target = resumes?.find((r) => r.id === syncResumeId) || resumes?.[0]
    if (!target) {
      toast.error('Create a resume first')
      return
    }
    copyDetails.mutate(target.id, {
      onSuccess: (patch) => onCopyDetails(patch),
    })
  }

  function handleReset() {
    patchCustomization({ ...DEFAULT_CUSTOMIZATION })
    setResetOpen(false)
    toast.success('Design reset to defaults')
  }

  const c = design.customization

  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <nav
        aria-label="Design sections"
        className="bg-background sticky top-0 z-10 flex gap-1 overflow-x-auto border-b px-3 py-2"
      >
        {SECTIONS.map((s) => (
          <a
            key={s.id}
            href={`#design-${s.id}`}
            className="text-muted-foreground hover:bg-muted hover:text-foreground shrink-0 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors"
          >
            {s.label}
          </a>
        ))}
      </nav>
      <CustomizeTabLayout>
        <DesignSection id="presets" label="Presets">
          <CustomizeCard
            title="Sync Styles"
            icon={Copy}
            description="Match your cover letter design to one of your resumes."
          >
            <div className="flex items-center gap-3">
              <Label htmlFor="letter-sync-resume" className="w-24 shrink-0">
                Resume
              </Label>
              <Select value={syncResumeId} onValueChange={(v) => setSyncResumeId(v || '')}>
                <SelectTrigger id="letter-sync-resume" className="flex-1">
                  <SelectValue placeholder="Pick a resume" />
                </SelectTrigger>
                <SelectContent>
                  {resumes?.map((r) => (
                    <SelectItem key={r.id} value={r.id}>
                      {r.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopyResumeDesign}
                disabled={!syncResumeId}
              >
                <Copy className="size-3.5" /> Copy design
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopyResumeDetails}
                disabled={!syncResumeId}
              >
                <Copy className="size-3.5" /> Copy sender details
              </Button>
            </div>
          </CustomizeCard>
        </DesignSection>
        <DesignSection id="typography" label="Typography">
          <TypographySettings
            customization={c}
            onPatch={(patch) => patchCustomization({ spacing: { ...c.spacing, ...patch } })}
            onFontChange={(patch) => patchCustomization({ font: { ...c.font, ...patch } })}
          />
        </DesignSection>
        <DesignSection id="layout" label="Layout">
          <HeaderControls
            customization={c}
            onHeaderPatch={(patch) => patchCustomization({ header: { ...c.header, ...patch } })}
            onPhotoPositionPatch={(patch) =>
              patchCustomization({ photoPosition: { ...c.photoPosition, ...patch } })
            }
            onSpacingPatch={(patch) => patchCustomization({ spacing: { ...c.spacing, ...patch } })}
          />
          <PageSpacingSettings
            customization={c}
            onPatch={(patch) => patchCustomization({ spacing: { ...c.spacing, ...patch } })}
            onRegionalPatch={(patch) =>
              patchCustomization({ regional: { ...c.regional, ...patch } })
            }
          />
          <CustomizeCard
            title="Letter date"
            icon={CalendarDays}
            description="Where the date line sits on the page."
          >
            <div className="grid grid-cols-3 gap-2">
              {(['left', 'center', 'right'] as const).map((pos) => (
                <button
                  key={pos}
                  type="button"
                  aria-pressed={(design.letterDateDisplay?.position || 'left') === pos}
                  onClick={() => onPatchDesign({ letterDateDisplay: { position: pos } })}
                  className={cn(
                    'rounded-xl border px-2 py-2 text-xs capitalize transition-colors',
                    (design.letterDateDisplay?.position || 'left') === pos
                      ? 'border-primary bg-primary/10 text-primary font-semibold'
                      : 'border-border bg-card text-foreground hover:bg-muted'
                  )}
                >
                  {pos}
                </button>
              ))}
            </div>
          </CustomizeCard>
        </DesignSection>
        <DesignSection id="colors" label="Colors">
          <ColorThemeSettings
            customization={c}
            onPatch={(patch) => patchCustomization({ colors: { ...c.colors, ...patch } })}
            onApplyAccentPatch={(patch) =>
              patchCustomization({ applyAccentColor: { ...c.applyAccentColor, ...patch } })
            }
          />
          <LinkStylingSettings
            customization={c}
            onLinksPatch={(patch) => patchCustomization({ links: { ...c.links, ...patch } })}
          />
          <PageFrameSettings
            customization={c}
            accent={customizationColors(c).accent}
            onPatch={(patch) => patchCustomization({ border: { ...c.border, ...patch } })}
          />
        </DesignSection>
        <DesignSection id="export" label="Export">
          <CustomizeCard title="Download" icon={FileText} description="Download file name.">
            <div className="flex items-center gap-3">
              <Label htmlFor="letter-file-name" className="w-24 shrink-0">
                File name
              </Label>
              <Input
                id="letter-file-name"
                className="flex-1"
                value={c.fileName || ''}
                onChange={(e) => patchCustomization({ fileName: e.target.value })}
                placeholder="Cover-Letter.pdf"
              />
            </div>
          </CustomizeCard>
          <div className="border-border bg-muted/40 flex items-center justify-between gap-3 rounded-2xl border p-4">
            <div className="min-w-0">
              <p className="text-sm font-semibold">Reset design</p>
              <p className="text-muted-foreground text-xs">
                Restore fonts, colors, header and page setup to their defaults.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="text-destructive hover:bg-destructive/10 shrink-0"
              onClick={() => setResetOpen(true)}
            >
              <RotateCcw className="size-3.5" />
              Reset
            </Button>
          </div>
        </DesignSection>
      </CustomizeTabLayout>
      <ConfirmDialog
        open={resetOpen}
        onOpenChange={setResetOpen}
        title="Reset design?"
        description="Fonts, colors, header and page setup go back to their defaults. This cannot be undone."
        confirmLabel="Reset design"
        destructive
        onConfirm={handleReset}
      />
    </div>
  )
}
