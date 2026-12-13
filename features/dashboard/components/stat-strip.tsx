import Link from 'next/link'
import { ArrowUpRight, FileText, KanbanSquare, Mail } from 'lucide-react'
import { Card } from '@/components/ui/card'

const STATS = [
  { label: 'Resumes', href: '/resumes', icon: FileText, key: 'resumes' },
  { label: 'Cover letters', href: '/letters', icon: Mail, key: 'letters' },
  { label: 'Tracked jobs', href: '/tracker', icon: KanbanSquare, key: 'jobs' },
] as const

export function StatStrip({
  resumes,
  letters,
  jobs,
}: {
  resumes: number
  letters: number
  jobs: number
}) {
  const values = { resumes, letters, jobs }
  return (
    <Card className="py-0">
      <div className="grid min-w-0 divide-y overflow-hidden sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {STATS.map((stat) => (
          <Link
            key={stat.key}
            href={stat.href}
            className="group hover:bg-muted/40 flex items-center gap-3.5 px-5 py-4 transition-colors"
          >
            <span className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
              <stat.icon className="size-[1.1rem]" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="stat-value block">{values[stat.key]}</span>
              <span className="text-muted-foreground block truncate text-xs">{stat.label}</span>
            </span>
            <ArrowUpRight className="text-muted-foreground size-4 shrink-0 opacity-0 transition-opacity group-hover:opacity-100" />
          </Link>
        ))}
      </div>
    </Card>
  )
}
