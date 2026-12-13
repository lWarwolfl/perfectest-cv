'use client'

import { CircleHelp } from 'lucide-react'

export function HelpFab({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="bg-primary text-primary-foreground shadow-pop fixed right-6 bottom-6 z-40 flex size-12 items-center justify-center rounded-full outline-none transition-colors hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-ring/40"
    >
      <CircleHelp className="size-5" />
    </button>
  )
}
