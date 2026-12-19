'use client'

import { ThemeToggle } from '@/components/common/theme-toggle'
import { EditorLogo } from '@/components/editor/screen-gate'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'
import { ArrowLeft, Download, FileText, SlidersHorizontal } from 'lucide-react'
import Link from 'next/link'

interface EditorHeaderProps {
  overviewHref: string
  onDownload: () => void
  share?: React.ReactNode
  saveStatus?: React.ReactNode
}

export default function EditorHeader({
  overviewHref,
  onDownload,
  share,
  saveStatus,
}: EditorHeaderProps) {
  return (
    <header className="border-border bg-card sticky top-0 z-20 flex h-16 shrink-0 items-center gap-4 border-b px-5 print:hidden">
      <div className="flex items-center gap-2">
        <Link
          href="/dashboard"
          className="flex items-center rounded-lg px-1 py-1 transition-opacity hover:opacity-80"
          aria-label="Perfectest CV home"
        >
          <EditorLogo />
        </Link>
        <Button
          variant="secondary"
          size="sm"
          className="max-lg:hidden"
          render={<Link href={overviewHref} />}
        >
          <ArrowLeft className="size-4" />
          Back
        </Button>
        <Button
          variant="secondary"
          size="icon-sm"
          className="lg:hidden"
          aria-label="Back"
          title="Back"
          render={<Link href={overviewHref} />}
        >
          <ArrowLeft className="size-4" />
        </Button>
      </div>
      <div className="ml-auto flex items-center gap-2">
        {saveStatus}
        <ThemeToggle />
        {share}
        <Button size="sm" onClick={onDownload}>
          <Download className="size-4" />
          <span className="max-sm:hidden">Download PDF</span>
        </Button>
      </div>
    </header>
  )
}

export function EditorTabs({
  value,
  onChange,
}: {
  value: 'content' | 'design'
  onChange: (tab: 'content' | 'design') => void
}) {
  const triggerClassName =
    'h-9 gap-2 rounded-[calc(var(--radius-xl)_-_3px)] px-4 text-xs font-semibold data-active:bg-card data-active:text-foreground dark:data-active:bg-card dark:data-active:border-border data-active:shadow-none group-data-[variant=default]/tabs-list:data-active:shadow-none focus-visible:ring-inset'

  return (
    <Tabs
      value={value}
      onValueChange={(tab) => onChange(tab as 'content' | 'design')}
      className="border-border/60 bg-card shrink-0 gap-0 border-b px-3 pb-2"
    >
      <TabsList
        aria-label="Editor mode"
        className="bg-muted/70 w-full gap-1 p-[3px] group-data-horizontal/tabs:h-auto"
      >
        <TabsTrigger value="content" className={triggerClassName}>
          <FileText className="size-3.5" />
          Content
        </TabsTrigger>
        <TabsTrigger value="design" className={triggerClassName}>
          <SlidersHorizontal className="size-3.5" />
          Design
        </TabsTrigger>
      </TabsList>
    </Tabs>
  )
}

export function EditorShell({
  header,
  sidebar,
  preview,
  className,
}: {
  header: React.ReactNode
  sidebar: React.ReactNode
  preview: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex h-full flex-col', className)}>
      {header}
      <div className="editor-body flex min-h-0 flex-1 max-lg:hidden">
        <aside
          aria-label="Document editor"
          className="editor-sidebar border-border bg-background flex w-[27rem] shrink-0 flex-col border-r xl:w-[30rem] print:hidden"
        >
          {sidebar}
        </aside>
        <main className="print-area flex min-h-0 min-w-0 flex-1 flex-col">{preview}</main>
      </div>
    </div>
  )
}
