'use client'

import { ThemeToggle } from '@/components/common/theme-toggle'
import { EditorLogo } from '@/components/editor/screen-gate'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'
import { Download, Eye } from 'lucide-react'
import Link from 'next/link'

interface EditorHeaderProps {
  overviewHref: string
  activeTab: 'content' | 'design'
  onTabChange: (tab: 'content' | 'design') => void
  onDownload: () => void
  share?: React.ReactNode
  saveStatus?: React.ReactNode
}

export default function EditorHeader({
  overviewHref,
  activeTab,
  onTabChange,
  onDownload,
  share,
  saveStatus,
}: EditorHeaderProps) {
  return (
    <header className="border-border bg-background/95 sticky top-0 z-20 flex h-14 shrink-0 items-center gap-3 border-b px-4 backdrop-blur">
      <div className="flex items-center gap-2">
        <Link
          href="/dashboard"
          className="flex items-center rounded-lg px-1 py-1 transition-opacity hover:opacity-80"
          aria-label="Perfectest CV home"
        >
          <EditorLogo />
        </Link>
        <Button
          variant="ghost"
          size="sm"
          className="max-lg:hidden"
          render={<Link href={overviewHref} />}
        >
          <Eye className="size-4" />
          Overview
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          className="lg:hidden"
          aria-label="Back to overview"
          title="Back to overview"
          render={<Link href={overviewHref} />}
        >
          <Eye className="size-4" />
        </Button>
      </div>
      <Tabs
        className="max-sm:hidden"
        value={activeTab}
        onValueChange={(v) => onTabChange(v as 'content' | 'design')}
      >
        <TabsList>
          <TabsTrigger value="content">Content</TabsTrigger>
          <TabsTrigger value="design">Design</TabsTrigger>
        </TabsList>
      </Tabs>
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
        <div className="border-border bg-card flex w-[30rem] shrink-0 flex-col border-r print:hidden">
          {sidebar}
        </div>
        <div className="print-area bg-muted/25 flex-1 overflow-auto p-6 print:bg-white print:p-0 lg:p-8">
          {preview}
        </div>
      </div>
    </div>
  )
}
