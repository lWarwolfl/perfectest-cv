'use client'

import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import { ArrowRight, ArrowUpRight, FileText, Mail, Plus, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { NameEditor } from '@/features/dashboard/components/name-editor'
import { AiSettingsCard } from '@/features/ai/components/ai-settings-card'
import { FlowcvSyncCard } from '@/features/resume/components/flowcv-sync-card'
import type { DashboardViewProps } from '@/features/dashboard/themes/types'

const METRICS = [
  { key: 'resumes', label: 'Resumes', href: '/resumes' },
  { key: 'letters', label: 'Cover letters', href: '/letters' },
  { key: 'jobs', label: 'Tracked jobs', href: '/tracker' },
] as const

const CHART_VARS = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
  'var(--chart-5)',
] as const

function seriesColor(index: number) {
  return CHART_VARS[index % CHART_VARS.length]
}

export function ConsoleDashboard({ data }: DashboardViewProps) {
  const totals: Record<(typeof METRICS)[number]['key'], number> = {
    resumes: data.resumeCount,
    letters: data.letterCount,
    jobs: data.jobCount,
  }

  const stageTotal = data.stages.reduce((sum, stage) => sum + stage.count, 0)
  const appsTotal = Math.max(data.jobCount, stageTotal, 1)
  const stageSummary = data.stages.map((stage) => `${stage.name}: ${stage.count}`).join(', ')

  const dayMax = Math.max(1, ...data.docsByDay.map((day) => Math.max(day.resumes, day.letters)))
  const docsSummary = data.docsByDay
    .map((day) => `${day.day}: ${day.resumes} resumes, ${day.letters} cover letters`)
    .join('. ')

  return (
    <div className="cd-root">
      <header className="cd-head flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex min-w-0 flex-col gap-2">
          <p className="cd-kicker">Workspace overview</p>
          <NameEditor name={data.name} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" className="min-h-10" render={<Link href="/letters" />}>
            <Mail className="size-3.5" />
            New letter
          </Button>
          <Button variant="outline" size="sm" className="min-h-10" render={<Link href="/ai" />}>
            <Sparkles className="size-3.5" />
            AI tools
          </Button>
          <Button size="sm" className="min-h-10" render={<Link href="/templates" />}>
            <Plus className="size-3.5" />
            New resume
          </Button>
        </div>
      </header>

      <div className="cd-frame">
        <section
          aria-label="Workspace totals"
          className="divide-border grid grid-cols-1 divide-y border-b border-border sm:grid-cols-3 sm:divide-x sm:divide-y-0"
        >
          {METRICS.map((metric) => (
            <Link key={metric.key} href={metric.href} className="cd-ledger-cell">
              <span className="cd-label">{metric.label}</span>
              <span className="flex items-baseline gap-2">
                <span className="cd-ledger-value">{totals[metric.key]}</span>
                <ArrowUpRight className="cd-ledger-arrow" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </section>

        <section
          aria-label="Recent activity"
          className="divide-border grid divide-y border-b border-border lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:divide-x lg:divide-y-0"
        >
          <div className="flex min-w-0 flex-col">
            <div className="flex items-center justify-between gap-3 pr-2 pl-4 pt-2 pb-1">
              <h2 className="cd-label">Recent work</h2>
              <Link href="/resumes" className="cd-textlink">
                All documents
                <ArrowRight className="size-3" aria-hidden="true" />
              </Link>
            </div>
            {data.recent.length === 0 ? (
              <p className="text-muted-foreground px-4 py-8 text-xs">
                Nothing yet. Create your first resume from a template to get started.
              </p>
            ) : (
              <ul className="cd-list">
                {data.recent.map((item) => (
                  <li key={`${item.kind}-${item.id}`}>
                    <Link href={item.href} className="cd-work-row">
                      {item.kind === 'resume' ? (
                        <FileText className="text-muted-foreground size-3.5 shrink-0" aria-hidden="true" />
                      ) : (
                        <Mail className="text-muted-foreground size-3.5 shrink-0" aria-hidden="true" />
                      )}
                      <span className="text-foreground min-w-0 flex-1 truncate text-[0.82rem] font-medium">
                        {item.title}
                      </span>
                      <span className="cd-tag">
                        {item.kind === 'resume' ? 'Resume' : 'Cover letter'}
                      </span>
                      <span className="text-muted-foreground font-mono text-[0.68rem] whitespace-nowrap">
                        Updated {formatDistanceToNow(new Date(item.updatedAt), { addSuffix: true })}
                      </span>
                      <ArrowUpRight className="cd-work-arrow" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex min-w-0 flex-col">
            <div className="flex items-center justify-between gap-3 pr-2 pl-4 pt-2 pb-1">
              <h2 className="cd-label">Applications</h2>
              <Link href="/tracker" className="cd-textlink">
                Board
                <ArrowRight className="size-3" aria-hidden="true" />
              </Link>
            </div>
            <div className="flex flex-col gap-3 px-4 pt-1 pb-4">
              <p className="text-muted-foreground text-[0.72rem]">
                <span className="text-foreground font-mono tabular-nums">{data.jobCount}</span>{' '}
                applications across{' '}
                <span className="text-foreground font-mono tabular-nums">{data.stages.length}</span>{' '}
                stages
              </p>
              <div
                className="cd-dist"
                role="img"
                aria-label={
                  data.stages.length > 0 ? `Applications by stage. ${stageSummary}` : 'No stages'
                }
              >
                {data.stages.map((stage, index) =>
                  stage.count > 0 ? (
                    <span
                      key={stage.name}
                      title={`${stage.name}: ${stage.count}`}
                      style={{
                        flexGrow: stage.count / appsTotal,
                        flexBasis: 0,
                        background: seriesColor(index),
                      }}
                    />
                  ) : null
                )}
              </div>
              {data.stages.length === 0 ? (
                <p className="text-muted-foreground text-xs">No jobs tracked yet.</p>
              ) : (
                <>
                  <div className="cd-stage-head">
                    <span>Stage</span>
                    <span>Count</span>
                  </div>
                  <ul className="cd-list">
                    {data.stages.map((stage, index) => (
                      <li key={stage.name}>
                        <Link href="/tracker" className="cd-stage-row">
                          <span
                            className="cd-dot"
                            style={{ background: seriesColor(index) }}
                            aria-hidden="true"
                          />
                          <span className="min-w-0 flex-1 truncate text-[0.78rem] font-medium">
                            {stage.name}
                          </span>
                          <span
                            className={`font-mono text-[0.72rem] tabular-nums ${
                              stage.count === 0 ? 'text-muted-foreground' : 'text-foreground'
                            }`}
                          >
                            {stage.count}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </div>
        </section>

        <section aria-label="Documents per day">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 pt-3 pb-2">
            <div className="flex min-w-0 items-baseline gap-3">
              <h2 className="cd-label">Documents</h2>
              <span className="text-muted-foreground text-[0.66rem]">
                Resumes and cover letters per day, last 7 active days
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="cd-legend">
                <span
                  className="cd-swatch"
                  style={{ background: 'var(--chart-1)' }}
                  aria-hidden="true"
                />
                Resumes
              </span>
              <span className="cd-legend">
                <span
                  className="cd-swatch"
                  style={{ background: 'var(--chart-3)' }}
                  aria-hidden="true"
                />
                Cover letters
              </span>
            </div>
          </div>
          {data.docsByDay.length === 0 ? (
            <p className="text-muted-foreground px-4 pb-4 text-xs">
              No documents yet. Create your first resume from a template to get started.
            </p>
          ) : (
            <div
              className="cd-plot"
              role="img"
              aria-label={`Documents created per day. ${docsSummary}`}
              style={{ gridTemplateColumns: `repeat(${data.docsByDay.length}, minmax(0, 1fr))` }}
            >
              {data.docsByDay.map((day) => (
                <div key={day.day} className="cd-day">
                  <div className="cd-cols">
                    <span
                      className="cd-bar"
                      data-empty={day.resumes === 0 ? 'true' : 'false'}
                      title={`${day.day}: ${day.resumes} resumes`}
                      style={{
                        height: `${(day.resumes / dayMax) * 100}%`,
                        background: 'var(--chart-1)',
                      }}
                    />
                    <span
                      className="cd-bar"
                      data-empty={day.letters === 0 ? 'true' : 'false'}
                      title={`${day.day}: ${day.letters} cover letters`}
                      style={{
                        height: `${(day.letters / dayMax) * 100}%`,
                        background: 'var(--chart-3)',
                      }}
                    />
                  </div>
                  <span className="cd-day-label">{day.day}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <section aria-label="Connections" className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <h2 className="cd-label">Connections</h2>
          <span className="cd-rule" aria-hidden="true" />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <AiSettingsCard />
          <FlowcvSyncCard resumes={data.resumeOptions} />
        </div>
      </section>
    </div>
  )
}
