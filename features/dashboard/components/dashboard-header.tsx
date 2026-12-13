import Link from 'next/link'
import { Mail, Plus, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { NameEditor } from '@/features/dashboard/components/name-editor'

export function DashboardHeader({ name }: { name: string }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <NameEditor name={name} />
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" size="sm" render={<Link href="/letters" />}>
          <Mail className="size-3.5" />
          New letter
        </Button>
        <Button variant="outline" size="sm" render={<Link href="/ai" />}>
          <Sparkles className="size-3.5" />
          AI tools
        </Button>
        <Button size="sm" render={<Link href="/templates" />}>
          <Plus className="size-4" />
          New resume
        </Button>
      </div>
    </div>
  )
}
