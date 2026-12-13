'use client'

import {
  AlignLeft,
  AlignCenter,
  ExternalLink,
  Mail,
  UserRound,
  Link2,
  BriefcaseBusiness,
} from 'lucide-react'
import { CustomizeCard } from './customize-tab-layout'
import StepperSlider from './stepper-slider'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { cn } from '@/lib/utils'
import type { Customization } from '@/features/resume/types'

interface HeaderControlsProps {
  customization: Customization
  onHeaderPatch: (patch: Partial<Customization['header']>) => void
  onPhotoPositionPatch: (patch: Partial<Customization['photoPosition']>) => void
  onSpacingPatch?: (patch: Partial<Customization['spacing']>) => void
  showPhoto?: boolean
}

interface LinkStylingProps {
  customization: Customization
  onLinksPatch: (patch: Partial<Customization['links']>) => void
}

interface WorkExperienceSettingsProps {
  customization: Customization
  onWorkDisplayPatch: (patch: Partial<Customization['workDisplay']>) => void
}

function OptionButton({
  active,
  onClick,
  children,
  className,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
  className?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'rounded-xl border px-2 py-2 text-xs transition-colors',
        active
          ? 'border-primary bg-primary/10 text-primary font-semibold'
          : 'border-border bg-card text-foreground hover:bg-muted',
        className
      )}
    >
      {children}
    </button>
  )
}

const ICON_STYLES = [
  'outline',
  'filled-circle',
  'soft-badge',
  'neutral-gray',
  'primary-accent',
] as const

function iconFrameCls(style: Customization['header']['iconStyle']) {
  switch (style) {
    case 'filled-circle':
      return 'rounded-full bg-primary text-primary-foreground p-1'
    case 'soft-badge':
      return 'rounded-md bg-primary/15 text-primary p-1'
    case 'neutral-gray':
      return 'text-muted-foreground'
    case 'primary-accent':
      return 'text-primary'
    default:
      return 'text-foreground'
  }
}

function IconSwatch({ style }: { style: Customization['header']['iconStyle'] }) {
  return (
    <span className={cn('inline-flex items-center justify-center', iconFrameCls(style))}>
      <Mail className="size-3.5" />
    </span>
  )
}

const SHAPE_CLS = {
  circle: 'rounded-full',
  square: 'rounded-none',
  'rounded-sm': 'rounded-sm',
  'rounded-md': 'rounded-md',
  'rounded-lg': 'rounded-lg',
} as const

export function LinkStylingSettings({ customization, onLinksPatch }: LinkStylingProps) {
  const links = customization.links
  return (
    <CustomizeCard
      title="Links"
      icon={Link2}
      description="Underline, color and icons for all links, including header contact details."
    >
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <Checkbox
            id="link-underline"
            checked={links.underline}
            onCheckedChange={(v) => onLinksPatch({ underline: v === true })}
          />
          <Label htmlFor="link-underline" className="cursor-pointer text-sm">
            Underline
          </Label>
        </div>
        <div className="flex items-center gap-2">
          <Checkbox
            id="link-accent"
            checked={links.useAccent}
            onCheckedChange={(v) => onLinksPatch({ useAccent: v === true })}
          />
          <Label htmlFor="link-accent" className="cursor-pointer text-sm">
            Accent color
          </Label>
        </div>
        <div className="flex items-center gap-2">
          <Checkbox
            id="link-icon"
            checked={links.icon}
            onCheckedChange={(v) => onLinksPatch({ icon: v === true })}
          />
          <Label htmlFor="link-icon" className="cursor-pointer text-sm">
            Link icon
          </Label>
        </div>
      </div>
      {links.icon && (
        <div className="grid grid-cols-2 gap-2">
          <OptionButton
            active={links.iconType === 'link'}
            onClick={() => onLinksPatch({ iconType: 'link' })}
          >
            <Link2 className="mx-auto block size-4" />
          </OptionButton>
          <OptionButton
            active={links.iconType === 'external'}
            onClick={() => onLinksPatch({ iconType: 'external' })}
          >
            <ExternalLink className="mx-auto block size-4" />
          </OptionButton>
        </div>
      )}
    </CustomizeCard>
  )
}

export function WorkExperienceSettings({
  customization,
  onWorkDisplayPatch,
}: WorkExperienceSettingsProps) {
  return (
    <CustomizeCard
      title="Work Experience"
      icon={BriefcaseBusiness}
      description="How job entries are displayed."
    >
      <div className="space-y-2">
        <Label className="text-foreground text-sm font-bold">Title / subtitle order</Label>
        <div className="grid grid-cols-2 gap-2">
          <OptionButton
            active={customization.workDisplay.jobTitleBeforeEmployer}
            onClick={() => onWorkDisplayPatch({ jobTitleBeforeEmployer: true })}
          >
            <span className="block text-center">Job Title - Employer</span>
          </OptionButton>
          <OptionButton
            active={!customization.workDisplay.jobTitleBeforeEmployer}
            onClick={() => onWorkDisplayPatch({ jobTitleBeforeEmployer: false })}
          >
            <span className="block text-center">Employer - Job Title</span>
          </OptionButton>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Checkbox
          id="work-group-promotions"
          checked={customization.workDisplay.groupPromotions}
          onCheckedChange={(v) => onWorkDisplayPatch({ groupPromotions: v === true })}
        />
        <Label htmlFor="work-group-promotions" className="cursor-pointer text-sm">
          Group promotions
        </Label>
      </div>
    </CustomizeCard>
  )
}

export default function HeaderControls({
  customization,
  onHeaderPatch,
  onPhotoPositionPatch,
  onSpacingPatch,
  showPhoto = true,
}: HeaderControlsProps) {
  const header = customization.header
  const photo = customization.photoPosition

  return (
    <CustomizeCard
      title="Header"
      icon={UserRound}
      description="Name, contact details, icons and photo."
    >
      <div className="space-y-2">
        <Label className="text-foreground text-sm font-bold">Text alignment</Label>
        <div className="grid grid-cols-2 gap-2">
          <OptionButton
            active={header.alignText === 'start'}
            onClick={() => onHeaderPatch({ alignText: 'start' })}
          >
            <AlignLeft className="mx-auto block size-4" />
            <span className="block text-center">Left</span>
          </OptionButton>
          <OptionButton
            active={header.alignText === 'center'}
            onClick={() => onHeaderPatch({ alignText: 'center' })}
          >
            <AlignCenter className="mx-auto block size-4" />
            <span className="block text-center">Center</span>
          </OptionButton>
        </div>
      </div>

      <div className="space-y-2">
        <Label className="text-foreground text-sm font-bold">Details arrangement</Label>
        <div className="grid grid-cols-3 gap-2">
          <OptionButton
            active={header.detailsArrangement === 'column'}
            onClick={() => onHeaderPatch({ detailsArrangement: 'column' })}
          >
            <span className="mx-auto mb-1 flex flex-col items-center gap-0.5">
              <span className="h-0.5 w-8 bg-current" />
              <span className="h-0.5 w-8 bg-current" />
              <span className="h-0.5 w-8 bg-current" />
            </span>
            <span className="block text-center">Stacked</span>
          </OptionButton>
          <OptionButton
            active={header.detailsArrangement === 'grid'}
            onClick={() => onHeaderPatch({ detailsArrangement: 'grid' })}
          >
            <span className="mx-auto mb-1 grid w-fit grid-cols-2 gap-0.5">
              <span className="h-0.5 w-4 bg-current" />
              <span className="h-0.5 w-4 bg-current" />
              <span className="h-0.5 w-4 bg-current" />
              <span className="h-0.5 w-4 bg-current" />
            </span>
            <span className="block text-center">Grid</span>
          </OptionButton>
          <OptionButton
            active={header.detailsArrangement === 'wrap'}
            onClick={() => onHeaderPatch({ detailsArrangement: 'wrap' })}
          >
            <span className="mx-auto mb-1 flex gap-2">
              <span className="flex flex-col gap-0.5">
                <span className="h-0.5 w-3 bg-current" />
                <span className="h-0.5 w-3 bg-current" />
              </span>
              <span className="flex flex-col gap-0.5">
                <span className="h-0.5 w-3 bg-current" />
                <span className="h-0.5 w-3 bg-current" />
              </span>
            </span>
            <span className="block text-center">Wrapped</span>
          </OptionButton>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {(['icon', 'bullet', 'bar'] as const).map((s) => (
            <OptionButton
              key={s}
              active={header.detailsSeparator === s}
              onClick={() => onHeaderPatch({ detailsSeparator: s })}
            >
              <span className="block text-center capitalize">
                {s === 'icon' ? 'Icon' : s === 'bullet' ? '• Bullet' : '| Bar'}
              </span>
            </OptionButton>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-foreground text-sm font-bold">Details font size</Label>
          <span className="text-foreground text-sm font-semibold">
            {customization.spacing.detailsFontSizePt || 12}px
          </span>
        </div>
        <StepperSlider
          min={8}
          max={20}
          value={customization.spacing.detailsFontSizePt || 12}
          onChange={(v) => onSpacingPatch?.({ detailsFontSizePt: v })}
          disabled={!onSpacingPatch}
        />
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-foreground text-sm font-bold">Details icon size</Label>
          <span className="text-foreground text-sm font-semibold">
            {customization.spacing.detailsIconSizePt || 10}px
          </span>
        </div>
        <StepperSlider
          min={6}
          max={20}
          value={customization.spacing.detailsIconSizePt || 10}
          onChange={(v) => onSpacingPatch?.({ detailsIconSizePt: v })}
          disabled={!onSpacingPatch}
        />
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-foreground text-sm font-bold">Title / job title gap</Label>
          <span className="text-foreground text-sm font-semibold">
            {customization.spacing.headerTitleGap ?? 12}px
          </span>
        </div>
        <StepperSlider
          min={0}
          max={40}
          value={customization.spacing.headerTitleGap ?? 12}
          onChange={(v) => onSpacingPatch?.({ headerTitleGap: v })}
          disabled={!onSpacingPatch}
        />
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-foreground text-sm font-bold">Detail item gap</Label>
          <span className="text-foreground text-sm font-semibold">
            {customization.spacing.detailsGap ?? 12}px
          </span>
        </div>
        <StepperSlider
          min={0}
          max={40}
          value={customization.spacing.detailsGap ?? 12}
          onChange={(v) => onSpacingPatch?.({ detailsGap: v })}
          disabled={!onSpacingPatch}
        />
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-foreground text-sm font-bold">Detail item gap Y</Label>
          <span className="text-foreground text-sm font-semibold">
            {customization.spacing.detailsGapY ?? 2}px
          </span>
        </div>
        <StepperSlider
          min={0}
          max={20}
          value={customization.spacing.detailsGapY ?? 2}
          onChange={(v) => onSpacingPatch?.({ detailsGapY: v })}
          disabled={!onSpacingPatch}
        />
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-foreground text-sm font-bold">Title → details gap</Label>
          <span className="text-foreground text-sm font-semibold">
            {customization.spacing.headerDetailsGap ?? 16}px
          </span>
        </div>
        <StepperSlider
          min={0}
          max={40}
          value={customization.spacing.headerDetailsGap ?? 16}
          onChange={(v) => onSpacingPatch?.({ headerDetailsGap: v })}
          disabled={!onSpacingPatch}
        />
      </div>

      <div className="space-y-2">
        <Label className="text-foreground text-sm font-bold">Icon style</Label>
        <div className="flex gap-2">
          {ICON_STYLES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onHeaderPatch({ iconStyle: s, iconFrame: 'none' })}
              className={cn(
                'flex h-11 flex-1 items-center justify-center rounded-xl border transition-colors',
                header.iconStyle === s && (!header.iconFrame || header.iconFrame === 'none')
                  ? 'border-primary bg-primary/10'
                  : 'border-border bg-card hover:bg-muted'
              )}
            >
              <IconSwatch style={s} />
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label className="text-foreground text-sm font-bold">Name style</Label>
        <div className="grid grid-cols-2 gap-2">
          <OptionButton
            active={header.nameStyle === 'regular'}
            onClick={() => onHeaderPatch({ nameStyle: 'regular' })}
          >
            <span className="block text-center font-normal">Aa</span>
          </OptionButton>
          <OptionButton
            active={header.nameStyle === 'bold'}
            onClick={() => onHeaderPatch({ nameStyle: 'bold' })}
          >
            <span className="block text-center font-bold">Aa</span>
          </OptionButton>
        </div>
      </div>

      <div className="space-y-2">
        <Label className="text-foreground text-sm font-bold">Professional title style</Label>
        <div className="grid grid-cols-2 gap-2">
          <OptionButton
            active={header.jobTitleStyle === 'normal'}
            onClick={() => onHeaderPatch({ jobTitleStyle: 'normal' })}
          >
            <span className="block text-center">Aa</span>
          </OptionButton>
          <OptionButton
            active={header.jobTitleStyle === 'italic'}
            onClick={() => onHeaderPatch({ jobTitleStyle: 'italic' })}
          >
            <span className="block text-center italic">Aa</span>
          </OptionButton>
        </div>
      </div>

      <div className="space-y-2">
        <Label className="text-foreground text-sm font-bold">Professional title position</Label>
        <div className="grid grid-cols-2 gap-2">
          <OptionButton
            active={header.jobTitlePosition === 'sameLine'}
            onClick={() => onHeaderPatch({ jobTitlePosition: 'sameLine' })}
          >
            <span className="block text-center">Try Same Line</span>
          </OptionButton>
          <OptionButton
            active={header.jobTitlePosition === 'below'}
            onClick={() => onHeaderPatch({ jobTitlePosition: 'below' })}
          >
            <span className="block text-center">Below</span>
          </OptionButton>
        </div>
      </div>

      {showPhoto && (
        <div className="space-y-2">
          <Label className="text-foreground text-sm font-bold">Photo</Label>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Checkbox
                id="hdr-photo-show"
                checked={photo.show}
                onCheckedChange={(v) => onPhotoPositionPatch({ show: v === true })}
              />
              <Label htmlFor="hdr-photo-show" className="cursor-pointer text-sm">
                Show
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="hdr-photo-gray"
                checked={photo.grayscale}
                onCheckedChange={(v) => onPhotoPositionPatch({ grayscale: v === true })}
              />
              <Label htmlFor="hdr-photo-gray" className="cursor-pointer text-sm">
                Grayscale
              </Label>
            </div>
          </div>
          {photo.show && (
            <>
              <div className="grid grid-cols-3 gap-2">
                <OptionButton
                  active={photo.position === 'left'}
                  onClick={() => onPhotoPositionPatch({ position: 'left' })}
                >
                  <span className="mx-auto mb-1 flex items-center gap-1">
                    <span className="size-3 rounded-full bg-current" />
                    <span className="flex flex-col gap-0.5">
                      <span className="h-0.5 w-5 bg-current" />
                      <span className="h-0.5 w-5 bg-current" />
                    </span>
                  </span>
                  <span className="block text-center">Left</span>
                </OptionButton>
                <OptionButton
                  active={photo.position === 'top'}
                  onClick={() => onPhotoPositionPatch({ position: 'top' })}
                >
                  <span className="mx-auto mb-1 flex flex-col items-center gap-0.5">
                    <span className="size-3 rounded-full bg-current" />
                    <span className="h-0.5 w-8 bg-current" />
                    <span className="h-0.5 w-8 bg-current" />
                  </span>
                  <span className="block text-center">Top</span>
                </OptionButton>
                <OptionButton
                  active={photo.position === 'right'}
                  onClick={() => onPhotoPositionPatch({ position: 'right' })}
                >
                  <span className="mx-auto mb-1 flex items-center gap-1">
                    <span className="flex flex-col gap-0.5">
                      <span className="h-0.5 w-5 bg-current" />
                      <span className="h-0.5 w-5 bg-current" />
                    </span>
                    <span className="size-3 rounded-full bg-current" />
                  </span>
                  <span className="block text-center">Right</span>
                </OptionButton>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {(['xs', 's', 'm', 'l', 'xl'] as const).map((s) => (
                  <OptionButton
                    key={s}
                    active={photo.size === s}
                    onClick={() => onPhotoPositionPatch({ size: s })}
                  >
                    <span className="block text-center uppercase">{s}</span>
                  </OptionButton>
                ))}
              </div>
              <div className="grid grid-cols-5 gap-2">
                {(['circle', 'square', 'rounded-sm', 'rounded-md', 'rounded-lg'] as const).map(
                  (s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => onPhotoPositionPatch({ shape: s })}
                      className={cn(
                        'flex h-11 items-center justify-center rounded-xl border transition-colors',
                        photo.shape === s
                          ? 'border-primary bg-primary/10'
                          : 'border-border bg-card hover:bg-muted'
                      )}
                    >
                      <span className={cn('size-6 bg-current', SHAPE_CLS[s])} />
                    </button>
                  )
                )}
              </div>
            </>
          )}
        </div>
      )}
    </CustomizeCard>
  )
}
