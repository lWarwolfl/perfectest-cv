'use client'

import { DashboardCharts } from '@/features/dashboard/components/dashboard-charts'
import { DashboardHeader } from '@/features/dashboard/components/dashboard-header'
import { AiSettingsCard } from '@/features/ai/components/ai-settings-card'
import { FlowcvSyncCard } from '@/features/resume/components/flowcv-sync-card'
import { ApplicationCountSection } from '@/features/tracker/components/application-count-section'
import { RecentWork } from '@/features/dashboard/components/recent-work'
import { StatStrip } from '@/features/dashboard/components/stat-strip'
import { LetterCountSection } from '@/features/letter/components/letter-count-section'
import { ResumeCountSection } from '@/features/resume/components/resume-count-section'
import { Card, CardContent } from '@/components/ui/card'
import type { DashboardViewProps } from '@/features/dashboard/themes/types'

export function CurrentDashboard({ data }: DashboardViewProps) {
  const jobStatus = data.stages.map((stage) => ({ ...stage, color: undefined }))
  const recent = data.recent.map((item) => ({
    ...item,
    updatedAt: new Date(item.updatedAt),
  }))

  return (
    <div className="space-y-6">
      <DashboardHeader name={data.name} />
      <StatStrip resumes={data.resumeCount} letters={data.letterCount} jobs={data.jobCount} />

      <div className="grid gap-4 lg:grid-cols-3">
        <RecentWork items={recent} />
        <Card>
          <CardContent className="space-y-4">
            <ApplicationCountSection
              total={data.jobCount}
              stageCount={data.stages.length}
              stages={jobStatus}
            />
            <div className="border-border space-y-3 border-t pt-4">
              <ResumeCountSection count={data.resumeCount} />
              <LetterCountSection count={data.letterCount} />
            </div>
          </CardContent>
        </Card>
      </div>

      <DashboardCharts docsByDay={data.docsByDay} jobStatus={jobStatus} />

      <div className="grid gap-4 lg:grid-cols-2">
        <AiSettingsCard />
        <FlowcvSyncCard resumes={data.resumeOptions} />
      </div>
    </div>
  )
}
