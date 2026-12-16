'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useEffect, useState } from 'react'
import { Check, Copy, Download } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import logo from '@public/logo.svg'

export function ShareFooter() {
  const [copied, setCopied] = useState(false)
  const [url, setUrl] = useState('')
  useEffect(() => setUrl(window.location.href), [])
  return (
    <footer className="text-muted-foreground flex w-full flex-wrap items-center justify-between gap-4 py-6 text-xs print:hidden">
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(window.location.href)
              setCopied(true)
              setTimeout(() => setCopied(false), 2000)
            } catch {
              toast.error('Could not copy the link. Copy it from your address bar.')
            }
          }}
        >
          {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
          {copied ? 'Copied' : 'Copy link'}
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={() => window.print()}>
          <Download className="size-3.5" /> Download PDF
        </Button>
        <span className="sr-only" role="status">
          {copied ? 'Link copied to clipboard' : ''}
        </span>
        <span className="min-w-0 truncate max-md:hidden" title={url}>
          {url}
        </span>
      </div>
      <span className="flex shrink-0 items-center gap-1.5">
        <Image alt="Perfectest CV logo" src={logo} className="size-5" />
        Made with{' '}
        <Link href="/" className="text-foreground font-medium hover:underline">
          Perfectest CV
        </Link>
      </span>
    </footer>
  )
}
