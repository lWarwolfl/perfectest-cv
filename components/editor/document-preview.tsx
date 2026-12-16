'use client'

import { useEffect, useRef, useState } from 'react'
import { Minus, Plus, Scan } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { pageDims } from '@/lib/page'

export function DocumentPreview({
  title,
  pageFormat = 'A4',
  children,
}: {
  title: string
  pageFormat?: 'A4' | 'US Letter'
  children: (zoom: number) => React.ReactNode
}) {
  const canvasRef = useRef<HTMLDivElement>(null)
  const [availableWidth, setAvailableWidth] = useState(794)
  const [zoom, setZoom] = useState<number | null>(null)
  const pageWidth = pageDims(pageFormat).widthMm * (794 / 210)
  const fit = zoom === null
  const scale = zoom ?? Math.min(1, Math.max(1, availableWidth) / pageWidth)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const update = () => {
      const style = getComputedStyle(canvas)
      setAvailableWidth(
        Math.min(
          860,
          canvas.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
        )
      )
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [])

  function changeZoom(delta: number) {
    setZoom(Math.min(2, Math.max(0.25, Math.round((scale + delta) * 100) / 100)))
  }

  return (
    <section aria-label="Document preview" className="flex min-h-0 min-w-0 flex-1 flex-col">
      <div className="border-border bg-background flex h-14 shrink-0 items-center gap-3 border-b px-5 print:hidden">
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-semibold">{title || 'Untitled document'}</p>
          <p className="text-muted-foreground text-[11px]">Live preview · {pageFormat}</p>
        </div>
        <div
          role="group"
          aria-label="Preview zoom"
          className="bg-muted flex shrink-0 items-center gap-1 rounded-xl p-1"
        >
          <Button
            size="icon-sm"
            variant="ghost"
            aria-label="Zoom out"
            title="Zoom out"
            disabled={scale <= 0.25}
            onClick={() => changeZoom(-0.1)}
          >
            <Minus className="size-4" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="w-14 px-0 tabular-nums"
            aria-label={`Zoom ${Math.round(scale * 100)} percent. Reset to 100 percent`}
            title="Reset to 100%"
            onClick={() => setZoom(1)}
          >
            {Math.round(scale * 100)}%
          </Button>
          <Button
            size="icon-sm"
            variant="ghost"
            aria-label="Zoom in"
            title="Zoom in"
            disabled={scale >= 2}
            onClick={() => changeZoom(0.1)}
          >
            <Plus className="size-4" />
          </Button>
          <span aria-hidden="true" className="bg-border mx-1 h-4 w-px" />
          <Button
            size="sm"
            variant={fit ? 'default' : 'ghost'}
            aria-pressed={fit}
            onClick={() => setZoom(null)}
          >
            <Scan className="size-3.5" /> Fit
          </Button>
        </div>
      </div>
      <div
        ref={canvasRef}
        className="editor-preview-canvas grid-lines bg-muted/50 min-h-0 flex-1 overflow-auto p-6 lg:p-8 print:bg-white print:p-0"
      >
        <div className={cn('preview-light mx-auto w-full', fit && 'max-w-[860px]')}>
          {children(scale)}
        </div>
      </div>
    </section>
  )
}
