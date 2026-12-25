'use client'

import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import { ArrowRight, ArrowUpRight, Clock, FileText, Mail, Plus, Sparkles } from 'lucide-react'
import { AiSettingsCard } from '@/features/ai/components/ai-settings-card'
import { NameEditor } from '@/features/dashboard/components/name-editor'
import { FlowcvSyncCard } from '@/features/resume/components/flowcv-sync-card'
import type { DashboardViewProps } from '@/features/dashboard/themes/types'

const FOCUS =
  'outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'

const GHOST_ACTION = `inline-flex min-h-10 items-center gap-2 rounded-full border border-border bg-card px-4 text-[0.82rem] font-medium text-foreground transition-colors duration-150 hover:bg-muted ${FOCUS}`

const PRIMARY_ACTION = `inline-flex min-h-10 items-center gap-2 rounded-full bg-primary px-4 text-[0.82rem] font-medium text-primary-foreground transition-colors duration-150 hover:bg-primary/90 ${FOCUS}`

const ARROW_OUT =
  'text-muted-foreground size-4 shrink-0 transition-[transform,color] duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary motion-reduce:transform-none'

const ARROW_RIGHT =
  'size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transform-none'

const DISPLAY = 'font-(family-name:--font-playfair-display)'

const TILE_LINK = `transition-colors duration-150 hover:bg-muted/60 ${FOCUS}`

function chartColor(index: number) {
  return `var(--chart-${(index % 5) + 1})`
}

export function BentoDashboard({ data }: DashboardViewProps) {
  const { recent, stages, docsByDay } = data
  const stageTotal = stages.reduce((sum, stage) => sum + stage.count, 0)
  const donutStops: string[] = []
  let cursor = 0
  stages.forEach((stage, index) => {
    if (stageTotal === 0 || stage.count <= 0) return
    const start = (cursor / stageTotal) * 100
    cursor += stage.count
    const end = (cursor / stageTotal) * 100
    donutStops.push(`${chartColor(index)} ${start}% ${end}%`)
  })
  const donutBackground =
    donutStops.length > 0 ? `conic-gradient(${donutStops.join(', ')})` : 'var(--muted)'
  const stageSummary = stages.map((stage) => `${stage.name} ${stage.count}`).join(', ')
  const donutLabel =
    stageSummary.length > 0
      ? `Job applications by stage (${data.jobCount} total): ${stageSummary}`
      : `Job applications (${data.jobCount} total)`
  const pipelineLabel = `${data.jobCount} applications across ${stages.length} stages: ${stageSummary}`
  const docMax = Math.max(1, ...docsByDay.map((day) => Math.max(day.resumes, day.letters)))
  const barHeight = (value: number) => `${Math.max(0, Math.min(100, (value / docMax) * 100))}%`

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <header className="bento-header flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <NameEditor name={data.name} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/letters" className={GHOST_ACTION}>
            <Mail className="size-4" />
            New letter
          </Link>
          <Link href="/ai" className={GHOST_ACTION}>
            <Sparkles className="size-4" />
            AI tools
          </Link>
          <Link href="/templates" className={PRIMARY_ACTION}>
            <Plus className="size-4" />
            New resume
          </Link>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12 lg:gap-5">
        <section
          aria-labelledby="bento-recent-title"
          className="bento-tile flex min-w-0 flex-col gap-5 p-5 sm:p-6 md:col-span-2 lg:col-span-7 lg:row-span-2 lg:p-7"
        >
          <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
            <div className="min-w-0">
              <h2
                id="bento-recent-title"
                className={`${DISPLAY} text-2xl leading-none font-semibold tracking-tight sm:text-[1.9rem]`}
              >
                Recent work
              </h2>
              <span
                aria-hidden="true"
                className="bg-primary mt-3 block h-[3px] w-10 rounded-full"
              />
            </div>
            <Link
              href="/resumes"
              className={`group text-muted-foreground hover:text-primary inline-flex min-h-10 items-center gap-1.5 rounded-full px-2 text-[0.82rem] font-medium transition-colors duration-150 ${FOCUS}`}
            >
              All documents
              <ArrowRight className={ARROW_RIGHT} />
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="text-muted-foreground flex flex-1 items-center justify-center px-4 py-10 text-center text-sm">
              Nothing yet. Create your first resume from a template to get started.
            </p>
          ) : (
            <ol className="divide-border flex flex-1 flex-col divide-y">
              {recent.map((item, index) => (
                <li key={`${item.kind}-${item.id}`} className="flex">
                  <Link
                    href={item.href}
                    className={`group -mx-2 flex flex-1 items-center gap-3 rounded-2xl px-2 py-4 sm:gap-4 ${TILE_LINK}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`${DISPLAY} text-muted-foreground group-hover:text-primary w-6 shrink-0 text-sm tabular-nums transition-colors duration-150`}
                    >
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={`${DISPLAY} block truncate text-[1.08rem] leading-snug font-medium`}
                      >
                        {item.title}
                      </span>
                      <span className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1">
                        <span className="text-primary flex items-center gap-1.5 text-[0.62rem] font-semibold tracking-[0.16em] uppercase">
                          {item.kind === 'resume' ? (
                            <FileText className="size-3" />
                          ) : (
                            <Mail className="size-3" />
                          )}
                          {item.kind === 'resume' ? 'Resume' : 'Cover letter'}
                        </span>
                        <span className="text-muted-foreground flex items-center gap-1 text-[0.72rem]">
                          <Clock className="size-3" />
                          Updated{' '}
                          {formatDistanceToNow(new Date(item.updatedAt), { addSuffix: true })}
                        </span>
                      </span>
                    </span>
                    <ArrowUpRight className={ARROW_OUT} />
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section
          aria-label="Resumes, cover letters and tracked jobs"
          className="bento-tile @container flex min-w-0 flex-col p-5 sm:p-6 lg:col-span-5"
        >
          <div className="flex flex-1 flex-col gap-5 @min-[24rem]:grid @min-[24rem]:grid-cols-[1.05fr_1px_0.9fr] @min-[24rem]:gap-0">
            <Link
              href="/resumes"
              className={`group hover:bg-muted/50 -mx-2 flex min-w-0 flex-col justify-between gap-6 rounded-2xl px-2 py-2 ${TILE_LINK}`}
            >
              <span className="flex items-start justify-between gap-3">
                <span className="text-muted-foreground text-[0.68rem] font-semibold tracking-[0.18em] uppercase">
                  Resumes
                </span>
                <ArrowUpRight className={ARROW_OUT} />
              </span>
              <span
                className={`${DISPLAY} block text-[3.25rem] leading-[0.82] font-semibold tracking-tight tabular-nums sm:text-[3.75rem]`}
              >
                {data.resumeCount}
              </span>
            </Link>
            <span aria-hidden="true" className="bg-border hidden @min-[24rem]:block" />
            <div className="divide-border border-border flex flex-col divide-y border-t @min-[24rem]:border-t-0 @min-[24rem]:pl-5">
              <Link
                href="/letters"
                className={`group hover:bg-muted/50 -mx-2 flex min-h-10 min-w-0 flex-1 items-center justify-between gap-3 rounded-2xl px-2 py-3 ${TILE_LINK}`}
              >
                <span className="min-w-0">
                  <span className="text-muted-foreground block text-[0.68rem] font-semibold tracking-[0.18em] uppercase">
                    Cover letters
                  </span>
                  <span
                    className={`${DISPLAY} mt-1.5 block text-[2rem] leading-none font-semibold tabular-nums`}
                  >
                    {data.letterCount}
                  </span>
                </span>
                <ArrowUpRight className={ARROW_OUT} />
              </Link>
              <Link
                href="/tracker"
                className={`group hover:bg-muted/50 -mx-2 flex min-h-10 min-w-0 flex-1 items-center justify-between gap-3 rounded-2xl px-2 py-3 ${TILE_LINK}`}
              >
                <span className="min-w-0">
                  <span className="text-muted-foreground block text-[0.68rem] font-semibold tracking-[0.18em] uppercase">
                    Tracked jobs
                  </span>
                  <span
                    className={`${DISPLAY} mt-1.5 block text-[2rem] leading-none font-semibold tabular-nums`}
                  >
                    {data.jobCount}
                  </span>
                </span>
                <ArrowUpRight className={ARROW_OUT} />
              </Link>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="bento-pipeline-title"
          className="bento-tile @container flex min-w-0 flex-col gap-4 p-5 sm:p-6 lg:col-span-5"
        >
          <div className="flex items-center justify-between gap-3">
            <h2
              id="bento-pipeline-title"
              className={`${DISPLAY} text-[1.3rem] leading-none font-semibold tracking-tight`}
            >
              Application count
            </h2>
            <Link
              href="/tracker"
              className={`group text-muted-foreground hover:text-primary inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full px-2 text-[0.82rem] font-medium transition-colors duration-150 ${FOCUS}`}
            >
              Board
              <ArrowRight className={ARROW_RIGHT} />
            </Link>
          </div>
          {data.jobCount === 0 ? (
            <p className="text-muted-foreground py-6 text-center text-sm">No jobs tracked yet.</p>
          ) : (
            <>
              <p className="text-muted-foreground text-[0.82rem]">
                {data.jobCount} {data.jobCount === 1 ? 'application' : 'applications'} across{' '}
                {stages.length} {stages.length === 1 ? 'stage' : 'stages'}
              </p>
              <div
                role="img"
                aria-label={pipelineLabel}
                className="bg-muted flex h-2.5 gap-[3px] overflow-hidden rounded-full"
              >
                {stages.map((stage, index) =>
                  stage.count > 0 && data.jobCount > 0 ? (
                    <span
                      key={stage.name}
                      className="h-full rounded-full"
                      style={{
                        width: `${(stage.count / data.jobCount) * 100}%`,
                        background: chartColor(index),
                      }}
                    />
                  ) : null
                )}
              </div>
              <ul className="grid grid-cols-1 gap-x-4 @min-[20rem]:grid-cols-2">
                {stages.map((stage, index) => (
                  <li key={stage.name} className="min-w-0">
                    <Link
                      href="/tracker"
                      className={`group text-foreground flex min-h-10 items-center gap-2.5 rounded-lg px-1 text-[0.85rem] ${TILE_LINK}`}
                    >
                      <span
                        aria-hidden="true"
                        className="size-2.5 shrink-0 rounded-full"
                        style={{ background: chartColor(index) }}
                      />
                      <span className="min-w-0 flex-1 truncate">{stage.name}</span>
                      <span className="text-muted-foreground group-hover:text-foreground tabular-nums transition-colors duration-150">
                        {stage.count}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        <section
          aria-labelledby="bento-donut-title"
          className="bento-tile @container flex min-w-0 flex-col gap-5 p-5 sm:p-6 md:col-span-2 lg:col-span-5"
        >
          <div className="min-w-0">
            <h2
              id="bento-donut-title"
              className={`${DISPLAY} text-[1.3rem] leading-none font-semibold tracking-tight`}
            >
              Job applications
            </h2>
            <p className="text-muted-foreground mt-2 text-[0.82rem]">
              Status of every job on your tracker board
            </p>
          </div>
          <div className="flex flex-1 flex-col items-start gap-5 @min-[20rem]:flex-row @min-[20rem]:items-center">
            <div
              role="img"
              aria-label={donutLabel}
              className="relative size-40 shrink-0 rounded-full sm:size-44"
              style={{ background: donutBackground }}
            >
              <div className="bg-card absolute inset-[26px] flex flex-col items-center justify-center rounded-full sm:inset-[29px]">
                <span
                  className={`${DISPLAY} text-[2.15rem] leading-none font-semibold tabular-nums`}
                >
                  {data.jobCount}
                </span>
                <span className="text-muted-foreground mt-1.5 text-[0.58rem] font-semibold tracking-[0.16em] uppercase">
                  {data.jobCount === 1 ? 'application' : 'applications'}
                </span>
              </div>
            </div>
            <ul className="divide-border w-full min-w-0 flex-1 divide-y">
              {stages.map((stage, index) => (
                <li key={stage.name} className="min-w-0">
                  <Link
                    href="/tracker"
                    className={`group text-foreground flex min-h-10 items-center gap-2.5 rounded-lg px-1 text-[0.85rem] ${TILE_LINK}`}
                  >
                    <span
                      aria-hidden="true"
                      className="size-2.5 shrink-0 rounded-full"
                      style={{ background: chartColor(index) }}
                    />
                    <span className="min-w-0 flex-1 truncate">{stage.name}</span>
                    <span className="text-muted-foreground group-hover:text-foreground tabular-nums transition-colors duration-150">
                      {stage.count}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section
          aria-labelledby="bento-docs-title"
          className="bento-tile flex min-w-0 flex-col gap-5 p-5 sm:p-6 md:col-span-2 lg:col-span-7"
        >
          <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
            <div className="min-w-0">
              <h2
                id="bento-docs-title"
                className={`${DISPLAY} text-[1.3rem] leading-none font-semibold tracking-tight`}
              >
                Documents
              </h2>
              <p className="text-muted-foreground mt-2 text-[0.82rem]">
                Resumes and cover letters created per day, last 7 active days
              </p>
            </div>
            <div className="text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.72rem]">
              <span className="flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="size-2 rounded-full"
                  style={{ background: 'var(--chart-1)' }}
                />
                Resumes
              </span>
              <span className="flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="size-2 rounded-full"
                  style={{ background: 'var(--chart-3)' }}
                />
                Cover Letters
              </span>
            </div>
          </div>
          {docsByDay.length === 0 ? (
            <p className="text-muted-foreground flex flex-1 items-center justify-center py-10 text-center text-sm">
              No documents yet.
            </p>
          ) : (
            <div className="flex min-h-44 flex-1 gap-1.5 sm:gap-3">
              {docsByDay.map((day) => (
                <div key={day.day} className="flex min-w-0 flex-1 flex-col gap-2">
                  <div className="relative min-h-36 flex-1">
                    <span
                      aria-hidden="true"
                      className="bg-border absolute inset-x-0 bottom-0 h-px"
                    />
                    <div className="absolute inset-0 flex items-end justify-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className="bg-chart-1 w-2.5 rounded-t-full sm:w-3"
                        style={{ height: barHeight(day.resumes) }}
                      />
                      <span
                        aria-hidden="true"
                        className="bg-chart-3 w-2.5 rounded-t-full sm:w-3"
                        style={{ height: barHeight(day.letters) }}
                      />
                    </div>
                    <span className="sr-only">
                      {day.day}: {day.resumes} resumes, {day.letters} cover letters
                    </span>
                  </div>
                  <span className="text-muted-foreground truncate text-center text-[0.68rem] tabular-nums">
                    {day.day}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section aria-label="AI connection" className="bento-widget md:col-span-2 lg:col-span-7">
          <AiSettingsCard />
        </section>
        <section
          aria-label="Import from FlowCV"
          className="bento-widget md:col-span-2 lg:col-span-5"
        >
          <FlowcvSyncCard resumes={data.resumeOptions} />
        </section>
      </div>
    </div>
  )
}
