import { getCurrentUser } from '@/lib/auth/server'
import { listResumesAction } from '@/server/resume/resume.actions'
import { listLettersAction } from '@/server/letter/letter.actions'
import { getTrackerAction } from '@/server/tracker/tracker.actions'
import { DashboardExperience } from '@/features/dashboard/themes/dashboard-experience'
import type { DashboardData } from '@/features/dashboard/themes/types'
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
      updatedAt: new Date(r.updatedAt).getTime(),
    })),
    ...letters.map((l) => ({
      id: l.id,
      title: l.title,
      kind: 'letter' as const,
      href: `/letters/${l.id}`,
      updatedAt: new Date(l.updatedAt).getTime(),
    })),
  ]
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, 5)

  const data: DashboardData = {
    name: user?.name ?? '',
    resumeCount: resumes.length,
    letterCount: letters.length,
    jobCount: cards.length,
    stages: jobStatus,
    recent,
    docsByDay,
    resumeOptions: resumes.map((r) => ({ id: r.id, title: r.title })),
  }

  return <DashboardExperience data={data} />
}
