import Link from 'next/link'
import { Button } from '@/components/ui/button'

export function ResumeCountSection({ count }: { count: number }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <h2 className="text-sm font-semibold">Resumes</h2>
      <span className="text-muted-foreground ml-auto text-sm tabular-nums">{count}</span>
      <Button variant="ghost" size="xs" render={<Link href="/resumes" />}>
        View
      </Button>
    </div>
  )
}
