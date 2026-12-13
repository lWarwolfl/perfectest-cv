import type { ReactNode } from 'react'

export function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <p className="text-muted-foreground text-[11px] font-semibold tracking-wider uppercase">
      {children}
    </p>
  )
}
