'use client'

import { useState } from 'react'
import { Scan, ZoomIn } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function DocumentPreview({
  title,
  pageFormat = 'A4',
  children,
}: {
  title: string
  pageFormat?: 'A4' | 'US Letter'
  children: (fit: boolean) => React.ReactNode
}) {
  const [fit, setFit] = useState(true)

  return (
    <section aria-label="Document preview" className="flex min-h-0 min-w-0 flex-1 flex-col">
      <div className="border-border bg-background flex h-14 shrink-0 items-center gap-3 border-b px-5 print:hidden">
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-semibold">{title || 'Untitled document'}</p>
          <p className="text-muted-foreground text-[11px]">Live preview · {pageFormat}</p>
        </div>
        <div role="group" aria-label="Preview zoom" className="bg-muted flex gap-1 rounded-xl p-1">
          <Button
            size="sm"
            variant={fit ? 'default' : 'ghost'}
            aria-pressed={fit}
            onClick={() => setFit(true)}
          >
            <Scan className="size-3.5" /> Fit
          </Button>
          <Button
            size="sm"
            variant={!fit ? 'default' : 'ghost'}
            aria-pressed={!fit}
            onClick={() => setFit(false)}
          >
            <ZoomIn className="size-3.5" /> 100%
          </Button>
        </div>
      </div>
      <div className="editor-preview-canvas bg-muted/50 min-h-0 flex-1 overflow-auto p-6 lg:p-8 print:bg-white print:p-0">
        <div
          className={cn('preview-light mx-auto', fit ? 'w-full max-w-[860px]' : 'w-max min-w-full')}
        >
          {children(fit)}
        </div>
      </div>
    </section>
  )
}
