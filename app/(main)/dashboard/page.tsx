import { getCurrentUser } from '@/lib/auth/server'
import { listResumesAction } from '@/server/resume/resume.actions'
import { listLettersAction } from '@/server/letter/letter.actions'
import { getTrackerAction } from '@/server/tracker/tracker.actions'
import { Card, CardContent } from '@/components/ui/card'
import { DashboardCharts } from '@/features/dashboard/components/dashboard-charts'
import { DashboardHeader } from '@/features/dashboard/components/dashboard-header'
import { RecentWork } from '@/features/dashboard/components/recent-work'
import { StatStrip } from '@/features/dashboard/components/stat-strip'
import { AiSettingsCard } from '@/features/ai/components/ai-settings-card'
import { LetterCountSection } from '@/features/letter/components/letter-count-section'
import { FlowcvSyncCard } from '@/features/resume/components/flowcv-sync-card'
import { ResumeCountSection } from '@/features/resume/components/resume-count-section'
import { ApplicationCountSection } from '@/features/tracker/components/application-count-section'
import { format } from 'date-fns'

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

  return (
    <div className="space-y-6">
      <DashboardHeader name={user?.name ?? ''} />
      <StatStrip resumes={resumes.length} letters={letters.length} jobs={cards.length} />

      <div className="grid gap-4 lg:grid-cols-3">
        <RecentWork items={recent} />
        <Card>
          <CardContent className="space-y-4">
            <ApplicationCountSection
              total={jobStatus.reduce((sum, stage) => sum + stage.count, 0)}
              stageCount={columns.length}
              stages={jobStatus}
            />
            <div className="border-border space-y-3 border-t pt-4">
              <ResumeCountSection count={resumes.length} />
              <LetterCountSection count={letters.length} />
            </div>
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
