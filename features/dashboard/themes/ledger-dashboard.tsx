'use client'

import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import { Button } from '@/components/ui/button'
import { AiSettingsCard } from '@/features/ai/components/ai-settings-card'
import { NameEditor } from '@/features/dashboard/components/name-editor'
import type { DashboardStage, DashboardViewProps } from '@/features/dashboard/themes/types'
import { FlowcvSyncCard } from '@/features/resume/components/flowcv-sync-card'

const CHART_TOKENS = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
  'var(--chart-5)',
]

const KIND_LABEL: Record<'resume' | 'letter', string> = {
  resume: 'Resume',
  letter: 'Cover letter',
}

const GHOST_ACTION =
  'ledger-ghost min-h-10 rounded-none border-2 border-border px-3 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors'

const PRIMARY_ACTION =
  'ledger-cta min-h-10 rounded-none border-2 border-border bg-primary px-3 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-primary-foreground hover:bg-primary'

function chartColor(index: number): string {
  return CHART_TOKENS[index % CHART_TOKENS.length]
}

function conicForStages(stages: DashboardStage[]): string {
  const total = stages.reduce((sum, stage) => sum + stage.count, 0)
  if (total <= 0) return 'var(--muted)'
  let cursor = 0
  const stops = stages.flatMap((stage, index) => {
    if (stage.count <= 0) return []
    const start = (cursor / total) * 100
    cursor += stage.count
    const end = (cursor / total) * 100
    return [`${chartColor(index)} ${start}% ${end}%`]
  })
  return `conic-gradient(${stops.join(', ')})`
}

function SectionHead({
  letter,
  id,
  label,
  note,
}: {
  letter: string
  id: string
  label: string
  note?: string
}) {
  return (
    <div>
      <h2 id={id} className="flex items-baseline gap-3">
        <span className="text-5xl leading-none font-extrabold tracking-[-0.05em] text-foreground sm:text-6xl">
          {letter}
        </span>
        <span className="ledger-kicker">{label}</span>
      </h2>
      {note ? (
        <p className="mt-3 max-w-[24ch] font-mono text-[11px] leading-relaxed text-muted-foreground">
          {note}
        </p>
      ) : null}
    </div>
  )
}

export function LedgerDashboard({ data }: DashboardViewProps) {
  const stats = [
    { key: '01', label: 'Resumes', value: data.resumeCount, href: '/resumes' },
    { key: '02', label: 'Cover letters', value: data.letterCount, href: '/letters' },
    { key: '03', label: 'Tracked jobs', value: data.jobCount, href: '/tracker' },
  ]
  const stageTotal = data.stages.reduce((sum, stage) => sum + stage.count, 0)
  const maxDocs = Math.max(
    1,
    ...data.docsByDay.map((day) => Math.max(day.resumes, day.letters))
  )
  const donut = conicForStages(data.stages)

  return (
    <article className="ledger text-foreground">
      <header className="grid gap-5 border-b-4 border-border pb-6 lg:grid-cols-12 lg:items-end lg:gap-8 lg:pb-8">
        <div className="min-w-0 lg:col-span-7">
          <p className="ledger-kicker mb-3">Perfectest CV / Dashboard</p>
          <div className="ledger-title">
            <NameEditor name={data.name} />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 lg:col-span-5 lg:justify-end">
          <Button variant="outline" className={GHOST_ACTION} render={<Link href="/letters" />}>
            New letter
          </Button>
          <Button variant="outline" className={GHOST_ACTION} render={<Link href="/ai" />}>
            AI tools
          </Button>
          <Button className={PRIMARY_ACTION} render={<Link href="/templates" />}>
            New resume
          </Button>
        </div>
      </header>

      <section
        aria-labelledby="ledger-statement-heading"
        className="border-b-4 border-border py-6 lg:py-8"
      >
        <div className="grid gap-5 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-3">
            <SectionHead letter="A" id="ledger-statement-heading" label="Statement" />
          </div>
          <div className="min-w-0 lg:col-span-9">
            <ol className="border-t-2 border-border">
              {stats.map((stat) => (
                <li key={stat.label} className="border-b-2 border-border">
                  <Link
                    href={stat.href}
                    className="group flex min-h-[76px] items-center gap-4 px-2 py-3 transition-colors hover:bg-foreground hover:text-background sm:gap-6 sm:px-3"
                  >
                    <span className="font-mono text-[11px] font-semibold tracking-[0.14em] text-muted-foreground group-hover:text-background sm:text-xs">
                      {stat.key}
                    </span>
                    <span className="min-w-0 flex-1 text-xl leading-none font-bold tracking-[-0.02em] sm:text-3xl">
                      {stat.label}
                    </span>
                    <span className="text-4xl leading-none font-extrabold tracking-[-0.04em] tabular-nums sm:text-6xl">
                      {stat.value}
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="ledger-recent-heading"
        className="border-b-4 border-border py-6 lg:py-8"
      >
        <div className="grid gap-5 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-3">
            <SectionHead letter="B" id="ledger-recent-heading" label="Recent work" />
            <Link
              href="/resumes"
              className="mt-5 inline-flex min-h-10 items-center border-2 border-border bg-card px-3 font-mono text-[11px] font-semibold tracking-[0.12em] text-card-foreground uppercase transition-colors hover:bg-foreground hover:text-background"
            >
              All documents
            </Link>
          </div>
          <div className="min-w-0 lg:col-span-9">
            <div className="ledger-slab bg-card">
              <div
                aria-hidden="true"
                className="hidden grid-cols-[3rem_minmax(0,1fr)_6.5rem_10.5rem] gap-3 border-b-2 border-border px-4 py-2.5 sm:grid"
              >
                <span className="ledger-kicker">No.</span>
                <span className="ledger-kicker">Document</span>
                <span className="ledger-kicker">Type</span>
                <span className="ledger-kicker">Updated</span>
              </div>
              {data.recent.length === 0 ? (
                <p className="px-4 py-6 font-mono text-xs text-muted-foreground">
                  Nothing yet. Create your first resume from a template to get started.
                </p>
              ) : (
                <ol>
                  {data.recent.map((item, index) => (
                    <li
                      key={`${item.kind}-${item.id}`}
                      className="border-b-2 border-border last:border-b-0"
                    >
                      <Link
                        href={item.href}
                        className="group grid min-h-14 grid-cols-[2.5rem_minmax(0,1fr)] items-center gap-x-3 gap-y-1 px-3 py-3 transition-colors hover:bg-foreground hover:text-background sm:grid-cols-[3rem_minmax(0,1fr)_6.5rem_10.5rem] sm:px-4"
                      >
                        <span className="col-start-1 row-start-1 font-mono text-[11px] font-semibold text-muted-foreground group-hover:text-background">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span className="col-start-2 row-start-1 min-w-0 truncate text-base leading-tight font-bold tracking-[-0.01em] sm:text-lg">
                          {item.title}
                        </span>
                        <span className="col-start-2 row-start-2 font-mono text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase group-hover:text-background sm:col-start-3 sm:row-start-1 sm:text-[11px]">
                          {KIND_LABEL[item.kind]}
                        </span>
                        <span className="col-start-2 row-start-3 font-mono text-[11px] leading-snug text-muted-foreground group-hover:text-background sm:col-start-4 sm:row-start-1">
                          Updated{' '}
                          {formatDistanceToNow(new Date(item.updatedAt), { addSuffix: true })}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="ledger-applications-heading"
        className="border-b-4 border-border py-6 lg:py-8"
      >
        <div className="ledger-slab bg-card">
          <div className="flex flex-col gap-5 border-b-2 border-border p-4 sm:flex-row sm:items-end sm:justify-between sm:gap-6 sm:p-6 lg:p-8">
            <div className="min-w-0">
              <SectionHead letter="C" id="ledger-applications-heading" label="Applications" />
              <p className="mt-3 font-mono text-[11px] leading-relaxed text-muted-foreground">
                Status of every job on your tracker board
              </p>
            </div>
            <div className="flex shrink-0 items-end gap-3 self-start sm:gap-4 sm:self-auto">
              <span className="text-[clamp(3.5rem,9vw,6.5rem)] leading-[0.78] font-extrabold tracking-[-0.06em] tabular-nums">
                {data.jobCount}
              </span>
              <span className="pb-1 font-mono text-[11px] leading-relaxed text-muted-foreground">
                applications
                <br />
                across {data.stages.length} stages
              </span>
            </div>
          </div>

          <div className="p-4 sm:p-6 lg:p-8">
            <p className="ledger-kicker">Pipeline</p>
            <div
              aria-hidden="true"
              className="mt-2 flex h-8 w-full overflow-hidden border-2 border-border bg-card sm:h-10"
            >
              {data.stages.map((stage, index) =>
                stage.count > 0 && stageTotal > 0 ? (
                  <span
                    key={stage.name}
                    className="ledger-seg block h-full"
                    style={{
                      width: `${(stage.count / stageTotal) * 100}%`,
                      backgroundColor: chartColor(index),
                    }}
                  />
                ) : null
              )}
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-center lg:gap-8">
              <div className="flex items-center justify-center lg:col-span-5">
                <div
                  aria-hidden="true"
                  className="relative aspect-square w-full max-w-[220px] rounded-full border-2 border-border"
                  style={{ background: donut }}
                >
                  <div className="absolute inset-[21%] flex flex-col items-center justify-center rounded-full border-2 border-border bg-card">
                    <span className="text-4xl leading-none font-extrabold tracking-[-0.04em] tabular-nums">
                      {data.jobCount}
                    </span>
                    <span className="mt-1 font-mono text-[9px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                      Total
                    </span>
                  </div>
                </div>
              </div>

              <div className="min-w-0 lg:col-span-7">
                <div className="grid grid-cols-[1rem_1.5rem_minmax(0,1fr)_3rem] items-center gap-2 border-b-2 border-border pb-2 sm:grid-cols-[1.25rem_2rem_minmax(0,1fr)_4.5rem]">
                  <span aria-hidden="true" className="block size-3 border-2 border-border bg-card" />
                  <span className="ledger-kicker">No.</span>
                  <span className="ledger-kicker">Stage</span>
                  <span className="ledger-kicker text-right">Count</span>
                </div>
                {data.stages.length === 0 ? (
                  <p className="py-4 font-mono text-xs text-muted-foreground">No stages yet.</p>
                ) : (
                  <ol>
                    {data.stages.map((stage, index) => (
                      <li key={stage.name} className="border-b-2 border-border last:border-b-0">
                        <Link
                          href="/tracker"
                          className="group grid min-h-12 grid-cols-[1rem_1.5rem_minmax(0,1fr)_3rem] items-center gap-2 px-1 py-2 transition-colors hover:bg-foreground hover:text-background sm:grid-cols-[1.25rem_2rem_minmax(0,1fr)_4.5rem]"
                        >
                          <span
                            aria-hidden="true"
                            className="block size-3 border-2 border-border"
                            style={{ backgroundColor: chartColor(index) }}
                          />
                          <span className="font-mono text-[11px] text-muted-foreground group-hover:text-background">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <span className="min-w-0 truncate text-base leading-tight font-bold tracking-[-0.01em]">
                            {stage.name}
                          </span>
                          <span className="text-right font-mono text-xl leading-none font-bold tabular-nums sm:text-2xl">
                            {stage.count}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="ledger-documents-heading"
        className="border-b-4 border-border py-6 lg:py-8"
      >
        <div className="grid gap-5 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <SectionHead
              letter="D"
              id="ledger-documents-heading"
              label="Documents"
              note="Resumes and cover letters created per day, last 7 active days"
            />
            <div className="mt-5 flex flex-wrap items-center gap-4">
              <span className="flex items-center gap-2 font-mono text-[10px] font-semibold tracking-[0.14em] text-foreground uppercase">
                <span
                  aria-hidden="true"
                  className="block size-3 border-2 border-border bg-[var(--chart-1)]"
                />
                Resumes
              </span>
              <span className="flex items-center gap-2 font-mono text-[10px] font-semibold tracking-[0.14em] text-foreground uppercase">
                <span
                  aria-hidden="true"
                  className="block size-3 border-2 border-border bg-[var(--chart-3)]"
                />
                Cover letters
              </span>
            </div>
          </div>
          <div className="min-w-0 lg:col-span-8">
            {data.docsByDay.length === 0 ? (
              <p className="border-b-2 border-border py-10 font-mono text-xs text-muted-foreground">
                No documents yet.
              </p>
            ) : (
              <div className="flex items-stretch gap-1.5 sm:gap-3">
                {data.docsByDay.map((day) => {
                  const resumePct = (day.resumes / maxDocs) * 100
                  const letterPct = (day.letters / maxDocs) * 100
                  return (
                    <div
                      key={day.day}
                      role="img"
                      aria-label={`${day.day}: ${day.resumes} resumes and ${day.letters} cover letters`}
                      className="flex min-w-0 flex-1 flex-col"
                    >
                      <div className="relative flex h-40 items-end justify-center gap-1 border-b-2 border-border pt-5 sm:h-52 sm:gap-2">
                        <div className="relative h-full w-1/2 max-w-[28px]">
                          {day.resumes > 0 ? (
                            <>
                              <span
                                aria-hidden="true"
                                className="absolute inset-x-0 text-center font-mono text-[10px] leading-none font-semibold tabular-nums"
                                style={{ bottom: `calc(${resumePct}% + 4px)` }}
                              >
                                {day.resumes}
                              </span>
                              <span
                                aria-hidden="true"
                                className="absolute inset-x-0 bottom-0 block"
                                style={{ height: `${resumePct}%`, backgroundColor: 'var(--chart-1)' }}
                              />
                            </>
                          ) : null}
                        </div>
                        <div className="relative h-full w-1/2 max-w-[28px]">
                          {day.letters > 0 ? (
                            <>
                              <span
                                aria-hidden="true"
                                className="absolute inset-x-0 text-center font-mono text-[10px] leading-none font-semibold tabular-nums"
                                style={{ bottom: `calc(${letterPct}% + 4px)` }}
                              >
                                {day.letters}
                              </span>
                              <span
                                aria-hidden="true"
                                className="absolute inset-x-0 bottom-0 block"
                                style={{ height: `${letterPct}%`, backgroundColor: 'var(--chart-3)' }}
                              />
                            </>
                          ) : null}
                        </div>
                      </div>
                      <span
                        aria-hidden="true"
                        className="mt-2 block text-center font-mono text-[10px] leading-none whitespace-nowrap text-muted-foreground"
                      >
                        {day.day}
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      <section aria-labelledby="ledger-tools-heading" className="py-6 lg:py-8">
        <div className="grid gap-5 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-3">
            <SectionHead
              letter="E"
              id="ledger-tools-heading"
              label="Tools"
              note="Connect your AI endpoint or pull a resume from FlowCV."
            />
          </div>
          <div className="grid min-w-0 items-stretch gap-6 lg:col-span-9 lg:grid-cols-2">
            <div className="ledger-box">
              <p className="border-b-2 border-border px-4 py-2 font-mono text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                Form E1
              </p>
              <AiSettingsCard />
            </div>
            <div className="ledger-box">
              <p className="border-b-2 border-border px-4 py-2 font-mono text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                Form E2
              </p>
              <FlowcvSyncCard resumes={data.resumeOptions} />
            </div>
          </div>
        </div>
      </section>
    </article>
  )
}
