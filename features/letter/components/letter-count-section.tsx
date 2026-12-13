import Link from 'next/link'
import { Button } from '@/components/ui/button'

export function LetterCountSection({ count }: { count: number }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <h2 className="text-sm font-semibold">Cover letters</h2>
      <span className="text-muted-foreground ml-auto text-sm tabular-nums">{count}</span>
      <Button variant="ghost" size="xs" render={<Link href="/letters" />}>
        View
      </Button>
    </div>
  )
}
