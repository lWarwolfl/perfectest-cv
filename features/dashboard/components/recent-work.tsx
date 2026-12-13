import Link from 'next/link'
import { Clock, FileText, Mail } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

export function RecentWork({
  items,
}: {
  items: {
    id: string
    title: string
    kind: 'resume' | 'letter'
    href: string
    updatedAt: Date
  }[]
}) {
  return (
    <Card className="lg:col-span-2">
      <CardContent className="space-y-1">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-semibold">Recent work</h2>
          <Button variant="ghost" size="xs" render={<Link href="/resumes" />}>
            All documents
          </Button>
        </div>
        {items.length === 0 ? (
          <p className="text-muted-foreground py-6 text-center text-sm">
            Nothing yet. Create your first resume from a template to get started.
          </p>
        ) : (
          items.map((doc) => (
            <Link
              key={`${doc.kind}-${doc.id}`}
              href={doc.href}
              className="hover:bg-muted/50 -mx-2 flex items-center gap-3 rounded-xl px-2 py-2.5 transition-colors"
            >
              <span className="border-border bg-card text-muted-foreground flex size-9 shrink-0 items-center justify-center rounded-lg border">
                {doc.kind === 'resume' ? <FileText className="size-4" /> : <Mail className="size-4" />}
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
  )
}
