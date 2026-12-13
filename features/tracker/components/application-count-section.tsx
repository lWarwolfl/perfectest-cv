import Link from 'next/link'
import { Button } from '@/components/ui/button'

export function ApplicationCountSection({
  total,
  stageCount,
  stages,
}: {
  total: number
  stageCount: number
  stages: { name: string; count: number; color?: string }[]
}) {
  return (
    <>
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">Application count</h2>
        <Button variant="ghost" size="xs" render={<Link href="/tracker" />}>
          Board
        </Button>
      </div>
      {total === 0 ? (
        <p className="text-muted-foreground py-6 text-center text-sm">No jobs tracked yet.</p>
      ) : (
        <>
          <p className="text-muted-foreground text-xs">
            {total} {total === 1 ? 'application' : 'applications'} across {stageCount}{' '}
            {stageCount === 1 ? 'stage' : 'stages'}
          </p>
          <div className="flex h-2 overflow-hidden rounded-full">
            {stages
              .filter((stage) => stage.count > 0)
              .map((stage, i) => (
                <span
                  key={stage.name}
                  title={`${stage.name}: ${stage.count}`}
                  style={{
                    width: `${(stage.count / total) * 100}%`,
                    background: stage.color || `var(--chart-${(i % 5) + 1})`,
                  }}
                  className="h-full"
                />
              ))}
          </div>
          <ul className="space-y-1.5">
            {stages.map((stage, i) => (
              <li key={stage.name} className="flex items-center gap-2.5 text-sm">
                <span
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ background: stage.color || `var(--chart-${(i % 5) + 1})` }}
                />
                <span className="min-w-0 flex-1 truncate">{stage.name}</span>
                <span className="text-muted-foreground tabular-nums">{stage.count}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  )
}
