import { getCurrentUser } from '@/lib/auth/server'
import { listResumesAction } from '@/server/resume/resume.actions'
import { listLettersAction } from '@/server/letter/letter.actions'
import { getTrackerAction } from '@/server/tracker/tracker.actions'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { DashboardCharts } from '@/components/dashboard/dashboard-charts'
import { NameEditor } from '@/components/dashboard/name-editor'
import { FlowcvSyncCard } from '@/components/dashboard/flowcv-sync-card'
import { AiSettingsCard } from '@/components/dashboard/ai-settings-card'
import {
  FileText,
  KanbanSquare,
  Mail,
  Plus,
  ArrowUpRight,
  Sparkles,
  Clock,
} from 'lucide-react'
import Link from 'next/link'
import { format, formatDistanceToNow } from 'date-fns'

export default async function DashboardPage() {
  const user = await getCurrentUser()
  const [resumes, letters, tracker] = await Promise.all([
    listResumesAction(),
    listLettersAction(),
    getTrackerAction(),
  ])

  const cards = tracker?.cards ?? []
  const columns = tracker?.columns ?? []

  const jobStatus = columns.map((col) => ({
    name: col.name,
    count: col.cardIds?.length ?? 0,
    color: col.color,
  }))

  const docBuckets = new Map<string, { label: string; resumes: number; letters: number }>()
  const bump = (createdAt: Date, kind: 'resumes' | 'letters') => {
    const key = format(createdAt, 'yyyy-MM-dd')
    const bucket = docBuckets.get(key) || {
      label: format(createdAt, 'd MMM'),
      resumes: 0,
      letters: 0,
    }
    bucket[kind]++
    docBuckets.set(key, bucket)
  }
  resumes.forEach((r) => bump(r.createdAt, 'resumes'))
  letters.forEach((l) => bump(l.createdAt, 'letters'))
  const docsByDay = [...docBuckets.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-7)
    .map(([, v]) => ({ day: v.label, resumes: v.resumes, letters: v.letters }))

  const recent = [
    ...resumes.map((r) => ({
      id: r.id,
      title: r.title,
      kind: 'resume' as const,
      href: `/resumes/${r.id}`,
      updatedAt: r.updatedAt,
    })),
    ...letters.map((l) => ({
      id: l.id,
      title: l.title,
      kind: 'letter' as const,
      href: `/letters/${l.id}`,
      updatedAt: l.updatedAt,
    })),
  ]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 5)

  const stats = [
    { label: 'Resumes', value: resumes.length, href: '/resumes', icon: FileText },
    { label: 'Cover letters', value: letters.length, href: '/letters', icon: Mail },
    { label: 'Tracked jobs', value: cards.length, href: '/tracker', icon: KanbanSquare },
  ]
  const pipelineTotal = jobStatus.reduce((sum, s) => sum + s.count, 0)
  const documentTotal = resumes.length + letters.length

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <NameEditor name={user?.name ?? ''} />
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

      <Card className="py-0">
        <div className="grid min-w-0 divide-y overflow-hidden sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {stats.map((s) => (
            <Link
              key={s.label}
              href={s.href}
              className="group hover:bg-muted/40 flex items-center gap-3.5 px-5 py-4 transition-colors"
            >
              <span className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
                <s.icon className="size-[1.1rem]" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="stat-value block">{s.value}</span>
                <span className="text-muted-foreground block truncate text-xs">{s.label}</span>
              </span>
              <ArrowUpRight className="text-muted-foreground size-4 shrink-0 opacity-0 transition-opacity group-hover:opacity-100" />
            </Link>
          ))}
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardContent className="space-y-1">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-sm font-semibold">Recent work</h2>
              <Button variant="ghost" size="xs" render={<Link href="/resumes" />}>
                All documents
              </Button>
            </div>
            {recent.length === 0 ? (
              <p className="text-muted-foreground py-6 text-center text-sm">
                Nothing yet. Create your first resume from a template to get started.
              </p>
            ) : (
              recent.map((doc) => (
                <Link
                  key={`${doc.kind}-${doc.id}`}
                  href={doc.href}
                  className="hover:bg-muted/50 -mx-2 flex items-center gap-3 rounded-xl px-2 py-2.5 transition-colors"
                >
                  <span className="border-border bg-card text-muted-foreground flex size-9 shrink-0 items-center justify-center rounded-lg border">
                    {doc.kind === 'resume' ? (
                      <FileText className="size-4" />
                    ) : (
                      <Mail className="size-4" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{doc.title}</span>
                    <span className="text-muted-foreground flex items-center gap-1 text-xs">
                      <Clock className="size-3" />
                      Updated {formatDistanceToNow(new Date(doc.updatedAt), { addSuffix: true })}
                    </span>
                  </span>
                  <span className="text-muted-foreground hidden text-xs sm:block">
                    {doc.kind === 'resume' ? 'Resume' : 'Cover letter'}
                  </span>
                </Link>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Application count</h2>
              <Button variant="ghost" size="xs" render={<Link href="/tracker" />}>
                Board
              </Button>
            </div>
            <div>
              <p className="stat-value">{pipelineTotal}</p>
              <p className="text-muted-foreground text-xs">
                {pipelineTotal === 1 ? 'Application' : 'Applications'}
                {columns.length > 0
                  ? ` across ${columns.length} ${columns.length === 1 ? 'stage' : 'stages'}`
                  : ''}
              </p>
            </div>
            <ul className="space-y-1.5 text-sm">
              <li className="flex items-center justify-between gap-3">
                <span>Resumes</span>
                <span className="text-muted-foreground tabular-nums">{resumes.length}</span>
              </li>
              <li className="flex items-center justify-between gap-3">
                <span>Cover letters</span>
                <span className="text-muted-foreground tabular-nums">{letters.length}</span>
              </li>
              <li className="border-border flex items-center justify-between gap-3 border-t pt-1.5 font-medium">
                <span>Documents</span>
                <span className="tabular-nums">{documentTotal}</span>
              </li>
            </ul>
            {pipelineTotal === 0 ? (
              <p className="text-muted-foreground text-sm">No jobs tracked yet.</p>
            ) : (
              <>
                <div className="flex h-2 overflow-hidden rounded-full">
                  {jobStatus
                    .filter((s) => s.count > 0)
                    .map((s, i) => (
                      <span
                        key={s.name}
                        title={`${s.name}: ${s.count}`}
                        style={{
                          width: `${(s.count / pipelineTotal) * 100}%`,
                          background: s.color || `var(--chart-${(i % 5) + 1})`,
                        }}
                        className="h-full"
                      />
                    ))}
                </div>
                <ul className="space-y-1.5">
                  {jobStatus.map((s, i) => (
                    <li key={s.name} className="flex items-center gap-2.5 text-sm">
                      <span
                        className="size-2.5 shrink-0 rounded-full"
                        style={{ background: s.color || `var(--chart-${(i % 5) + 1})` }}
                      />
                      <span className="min-w-0 flex-1 truncate">{s.name}</span>
                      <span className="text-muted-foreground tabular-nums">{s.count}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <DashboardCharts docsByDay={docsByDay} jobStatus={jobStatus} />

      <div className="grid gap-4 lg:grid-cols-2">
        <AiSettingsCard />
        <FlowcvSyncCard resumes={resumes.map((r) => ({ id: r.id, title: r.title }))} />
      </div>
    </div>
  )
}
