import { ShareFooter } from '@/components/common/share-footer'

export function SharedDocument({
  title,
  kind,
  pageFormat,
  width,
  children,
}: {
  title: string
  kind: string
  pageFormat: string
  width: number
  children: React.ReactNode
}) {
  return (
    <div className="grid-lines bg-background min-h-screen px-4 py-6 sm:px-8 sm:py-10">
      <div className="mx-auto w-full" style={{ maxWidth: width }}>
        <header className="mb-6 flex items-end justify-between gap-4 print:hidden">
          <div className="min-w-0">
            <p className="text-muted-foreground mb-1 text-xs font-medium">{kind}</p>
            <h1 className="text-foreground truncate text-lg font-semibold tracking-tight sm:text-xl">
              {title}
            </h1>
          </div>
          <span className="border-border bg-card text-muted-foreground shrink-0 rounded-lg border px-2.5 py-1 text-xs">
            {pageFormat}
          </span>
        </header>
        <main className="print-area preview-light" aria-label={kind}>
          {children}
        </main>
        <ShareFooter />
      </div>
    </div>
  )
}
