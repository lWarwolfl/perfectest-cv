'use client'

import { useState } from 'react'
import { Heading, List, Palette, Rows3, Sparkles, UserRound } from 'lucide-react'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import CustomizeTabLayout, { CustomizeCard, type CustomizeGroup } from './customize-tab-layout'
import PresetGallery from './preset-gallery'
import PageFrameSettings from './page-frame-settings'
import TemplateLayoutSettings from './template-layout-settings'
import TypographySettings from './typography-settings'
import ColorThemeSettings from './color-theme-settings'
import HeaderControls, { LinkStylingSettings, WorkExperienceSettings } from './header-controls'
import PageSpacingSettings from './page-spacing-settings'
import EntryFormattingSettings from './entry-formatting-settings'
import SkillsStyleSettings from './skills/skills-style-settings'
import SectionDisplayPanel from './skills/section-display-panel'
import { useResumeStyleStore } from '@/stores/use-resume-style-store'
import { customizationColors } from '@/features/resume/customization'
import { DEFAULT_CUSTOMIZATION } from '@/features/resume/defaults'
import type { Customization, TSection } from '@/features/resume/types'

interface StyleSettingsProps {
  sections: TSection[]
  onChange: (next: Customization) => void
  onReorderSections: (sectionIds: string[]) => void
  onToggleSection: (sectionId: string, hidden: boolean) => void
}

const TITLE_ICON_OPTIONS: { value: Customization['heading']['icons']; label: string }[] = [
  { value: 'none', label: 'Off' },
  { value: 'outline', label: 'Outline' },
  { value: 'filled', label: 'Filled' },
]

function SectionTitleSettings({
  icons,
  onChange,
}: {
  icons: Customization['heading']['icons']
  onChange: (icons: Customization['heading']['icons']) => void
}) {
  return (
    <CustomizeCard
      title="Section titles"
      icon={Heading}
      description="Show or hide the icon beside each section title."
    >
      <div className="space-y-2">
        <Label className="text-foreground text-sm font-bold">Title icons</Label>
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Title icons">
          {TITLE_ICON_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={icons === option.value}
              onClick={() => onChange(option.value)}
              className={cn(
                'rounded-xl border px-2 py-2 text-xs transition-colors',
                icons === option.value
                  ? 'border-primary bg-primary/10 text-primary font-semibold'
                  : 'border-border bg-card text-foreground hover:bg-muted'
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
    </CustomizeCard>
  )
}

const GROUPS: CustomizeGroup[] = [
  { id: 'presets', label: 'Presets', icon: Sparkles },
  { id: 'style', label: 'Style', icon: Palette },
  { id: 'layout', label: 'Layout', icon: Rows3 },
  { id: 'header', label: 'Header', icon: UserRound },
  { id: 'content', label: 'Content', icon: List },
]

export default function StyleSettings({
  sections,
  onChange,
  onReorderSections,
  onToggleSection,
}: StyleSettingsProps) {
  const store = useResumeStyleStore()
  const [group, setGroup] = useState('presets')
  const customization = store.customization

  function emit(patch: Partial<Customization>) {
    onChange({ ...customization, ...patch } as Customization)
  }

  function apply(patch: Partial<Customization>) {
    store.applyPatch(patch)
    emit(patch)
  }

  const { accent } = customizationColors(customization)

  const sectionDisplays = (
    <>
      <SkillsStyleSettings
        customization={customization}
        onSectionDisplayPatch={(section, patch) => {
          store.patchSectionDisplay(section, patch)
          emit({
            [section]: { ...customization[section], ...patch },
          } as Partial<Customization>)
        }}
      />
      {(['certificate', 'interest', 'language'] as const).map((section) => (
        <SectionDisplayPanel
          key={section}
          customization={customization}
          section={section}
          onSectionDisplayPatch={(s, patch) => {
            store.patchSectionDisplay(s, patch)
            emit({ [s]: { ...customization[s], ...patch } } as Partial<Customization>)
          }}
        />
      ))}
    </>
  )

  const panels: Record<string, React.ReactNode> = {
    presets: (
      <PresetGallery
        customization={customization}
        onApply={apply}
        onReset={() => {
          store.reset()
          onChange({ ...DEFAULT_CUSTOMIZATION })
        }}
      />
    ),
    style: (
      <>
        <TypographySettings
          customization={customization}
          onPatch={(patch) => {
            store.patchSpacing(patch)
            emit({ spacing: { ...customization.spacing, ...patch } })
          }}
          onFontChange={(patch) => {
            store.patchFont(patch)
            emit({ font: { ...customization.font, ...patch } })
          }}
        />
        <SectionTitleSettings
          icons={customization.heading.icons}
          onChange={(icons) => {
            store.patchHeading({ icons })
            emit({ heading: { ...customization.heading, icons } })
          }}
        />
        <ColorThemeSettings
          customization={customization}
          onPatch={(patch) => {
            store.patchColors(patch)
            emit({ colors: { ...customization.colors, ...patch } })
          }}
          onApplyAccentPatch={(patch) => {
            store.patchApplyAccentColor(patch)
            emit({ applyAccentColor: { ...customization.applyAccentColor, ...patch } })
          }}
        />
        <PageFrameSettings
          customization={customization}
          accent={accent}
          onPatch={(patch) => {
            store.patchBorder(patch)
            emit({ border: { ...customization.border, ...patch } })
          }}
        />
      </>
    ),
    layout: (
      <>
        <TemplateLayoutSettings
          customization={customization}
          sections={sections}
          onPatch={(patch) => {
            store.patchLayout(patch)
            emit({ layout: { ...customization.layout, ...patch } })
          }}
          onReorderSections={onReorderSections}
          onToggleSection={onToggleSection}
        />
        <PageSpacingSettings
          customization={customization}
          onPatch={(patch) => {
            store.patchSpacing(patch)
            emit({ spacing: { ...customization.spacing, ...patch } })
          }}
          onRegionalPatch={(patch) => {
            store.patchRegional(patch)
            emit({ regional: { ...customization.regional, ...patch } })
          }}
        />
      </>
    ),
    header: (
      <>
        <HeaderControls
          customization={customization}
          onHeaderPatch={(patch) => {
            store.patchHeader(patch)
            emit({ header: { ...customization.header, ...patch } })
          }}
          onPhotoPositionPatch={(patch) => {
            store.patchPhotoPosition(patch)
            emit({ photoPosition: { ...customization.photoPosition, ...patch } })
          }}
          onSpacingPatch={(patch) => {
            store.patchSpacing(patch)
            emit({ spacing: { ...customization.spacing, ...patch } })
          }}
        />
        <LinkStylingSettings
          customization={customization}
          onLinksPatch={(patch) => {
            store.patchLinks(patch)
            emit({ links: { ...customization.links, ...patch } })
          }}
        />
      </>
    ),
    content: (
      <>
        <WorkExperienceSettings
          customization={customization}
          onWorkDisplayPatch={(patch) => {
            store.patchWorkDisplay(patch)
            emit({ workDisplay: { ...customization.workDisplay, ...patch } })
          }}
        />
        <EntryFormattingSettings
          customization={customization}
          onEntryLayoutPatch={(patch) => {
            store.patchEntryLayout(patch)
            emit({ entryLayout: { ...customization.entryLayout, ...patch } })
          }}
          onRegionalPatch={(patch) => {
            store.patchRegional(patch)
            emit({ regional: { ...customization.regional, ...patch } })
          }}
          onFileNameChange={(fileName) => {
            emit({ fileName })
          }}
        />
        {sectionDisplays}
      </>
    ),
  }

  const active = panels[group] ? group : 'presets'

  return (
    <CustomizeTabLayout groups={GROUPS} active={active} onSelect={setGroup}>
      {panels[active]}
    </CustomizeTabLayout>
  )
}
