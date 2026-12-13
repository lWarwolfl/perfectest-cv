'use client'

import { RotateCcw, Sparkles } from 'lucide-react'
import { CustomizeCard } from './customize-tab-layout'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { ACCENT_PALETTES, STYLE_PRESETS } from '@/features/resume/presets'
import { withAccent } from '@/features/resume/customization'
import type { Customization } from '@/features/resume/types'

export default function PresetGallery({
  customization,
  onApply,
  onReset,
}: {
  customization: Customization
  onApply: (patch: Partial<Customization>) => void
  onReset: () => void
}) {
  return (
    <CustomizeCard
      title="Design presets"
      icon={Sparkles}
      description="Apply a complete look in one click, then fine-tune any group."
    >
      <div className="grid grid-cols-2 gap-3">
        {STYLE_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => onApply(preset.patch)}
            title={preset.hint}
            className="border-border hover:border-primary/50 hover:bg-muted/40 group flex flex-col gap-2 rounded-xl border p-2 text-left transition-colors"
          >
            <span className="flex h-20 flex-col gap-1.5 rounded-lg border bg-white p-2.5 shadow-xs">
              <span className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-[3px]" style={{ background: preset.swatch }} />
                <span className="h-1.5 w-10 rounded-full" style={{ background: preset.swatch }} />
              </span>
              <span className="bg-muted-foreground/20 h-1 w-full rounded-full" />
              <span className="bg-muted-foreground/20 h-1 w-4/5 rounded-full" />
              <span className="bg-muted-foreground/20 h-1 w-11/12 rounded-full" />
              <span className="bg-muted-foreground/20 h-1 w-3/5 rounded-full" />
            </span>
            <span className="min-w-0">
              <span className="text-foreground block truncate text-xs font-semibold">
                {preset.name}
              </span>
              <span className="text-muted-foreground block truncate text-[0.7rem]">
                {preset.hint}
              </span>
            </span>
          </button>
        ))}
      </div>

      <div className="space-y-2">
        <Label className="text-foreground text-sm font-bold">Accent color</Label>
        <div className="flex flex-wrap gap-2">
          {ACCENT_PALETTES.map((palette) => (
            <button
              key={palette.name}
              type="button"
              title={palette.name}
              aria-label={`Accent ${palette.name}`}
              onClick={() => onApply({ colors: withAccent(customization.colors, palette.accent) })}
              className="ring-foreground/15 hover:ring-foreground/40 size-7 rounded-full ring-1 transition-shadow hover:ring-2"
              style={{ background: palette.accent }}
            />
          ))}
        </div>
      </div>

      <Button variant="outline" size="sm" className="w-full" onClick={onReset}>
        <RotateCcw className="size-3.5" />
        Reset all customizations
      </Button>
    </CustomizeCard>
  )
}
