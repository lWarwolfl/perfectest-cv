'use client'

import { Frame } from 'lucide-react'
import { CustomizeCard } from './customize-tab-layout'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import type { Customization } from '@/features/resume/types'

const FRAME_STYLES: { value: Customization['border']['selectedStyle']; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'line', label: 'Outline' },
  { value: 'filled', label: 'Filled band' },
]

const WIDTHS: { value: string; label: string; px: number }[] = [
  { value: 's', label: 'S', px: 1 },
  { value: 'm', label: 'M', px: 2 },
  { value: 'l', label: 'L', px: 3 },
]

export default function PageFrameSettings({
  customization,
  onPatch,
  accent,
}: {
  customization: Customization
  onPatch: (patch: Partial<Customization['border']>) => void
  accent: string
}) {
  const border = customization.border
  const frameOn = border.selectedStyle !== 'none'
  const frameKey: 'line' | 'filled' = border.selectedStyle === 'filled' ? 'filled' : 'line'
  const currentWidth = border.width[frameKey]
  return (
    <CustomizeCard
      title="Page frame"
      icon={Frame}
      description="A colored edge around the page, drawn in your accent color."
    >
      <div className="grid grid-cols-3 gap-2">
        {FRAME_STYLES.map((option) => {
          const active = border.selectedStyle === option.value
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => onPatch({ selectedStyle: option.value })}
              className={cn(
                'flex flex-col items-center gap-2 rounded-xl border px-2 py-2.5 text-xs transition-colors',
                active
                  ? 'border-primary bg-primary/10 text-primary font-semibold'
                  : 'border-border bg-card text-foreground hover:bg-muted'
              )}
            >
              <span
                className="border-border h-8 w-6 rounded-[3px] border"
                style={
                  option.value === 'line'
                    ? { borderWidth: 2, borderColor: accent }
                    : option.value === 'filled'
                      ? { background: `color-mix(in srgb, ${accent} 14%, white)` }
                      : undefined
                }
              />
              {option.label}
            </button>
          )
        })}
      </div>

      {frameOn && (
        <div className="space-y-2">
          <Label className="text-foreground text-sm font-bold">Thickness</Label>
          <div className="grid grid-cols-3 gap-2">
            {WIDTHS.map((w) => (
              <button
                key={w.value}
                type="button"
                aria-pressed={currentWidth === w.value}
                onClick={() => onPatch({ width: { ...border.width, [frameKey]: w.value } })}
                className={cn(
                  'rounded-xl border px-2 py-2 text-xs transition-colors',
                  currentWidth === w.value
                    ? 'border-primary bg-primary/10 text-primary font-semibold'
                    : 'border-border bg-card text-foreground hover:bg-muted'
                )}
              >
                {w.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </CustomizeCard>
  )
}
