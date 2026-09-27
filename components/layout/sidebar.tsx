'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  FileText,
  LayoutTemplate,
  Mail,
  KanbanSquare,
  Sparkles,
  Plus,
} from 'lucide-react'
import logo from '@public/logo.svg'
import { ThemeToggle } from '@/components/common/theme-toggle'
import { LogoutButton } from '@/features/auth/components/sign-out-button'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

const NAV = [
  {
    group: 'Overview',
    items: [{ href: '/dashboard', name: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    group: 'Documents',
    items: [
      { href: '/resumes', name: 'Resumes', icon: FileText },
      { href: '/letters', name: 'Cover Letters', icon: Mail },
      { href: '/templates', name: 'Templates', icon: LayoutTemplate },
    ],
  },
  {
    group: 'Job hunt',
    items: [
      { href: '/tracker', name: 'Job Tracker', icon: KanbanSquare },
      { href: '/ai', name: 'AI Tools', icon: Sparkles },
    ],
  },
]

const FLAT_NAV = NAV.flatMap((g) => g.items)

function useActive() {
  const pathname = usePathname()
  return (href: string) => pathname === href || pathname.startsWith(`${href}/`)
}

function initials(email?: string | null) {
  const handle = (email || '').split('@')[0].replace(/[._-]+/g, ' ').trim()
  if (!handle) return 'CV'
  const parts = handle.split(' ').filter(Boolean)
  return (parts.length > 1 ? parts[0][0] + parts[1][0] : handle.slice(0, 2)).toUpperCase()
}

export default function Sidebar({ email }: { email?: string | null }) {
  const isActive = useActive()
  return (
    <aside className="border-sidebar-border bg-sidebar text-sidebar-foreground m-3 hidden w-64 shrink-0 flex-col self-start overflow-hidden rounded-2xl border md:sticky md:top-3 md:flex md:h-[calc(100dvh-1.5rem)]">
      <Link
        href="/dashboard"
        className="hover:bg-sidebar-accent/60 flex items-center gap-2.5 px-4 py-4 transition-colors"
      >
        <Image alt="Perfectest CV logo" src={logo} className="size-9" />
        <span className="min-w-0">
          <span className="block truncate text-[0.95rem] leading-tight font-semibold">
            Perfectest CV
          </span>
          <span className="text-muted-foreground block truncate text-[11px]">Resume workspace</span>
        </span>
      </Link>

      <div className="px-3 pb-2">
        <Button className="w-full" render={<Link href="/templates" />}>
          <Plus className="size-4" />
          New resume
        </Button>
      </div>

      <nav className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-3 py-2">
        {NAV.map((group) => (
          <div key={group.group} className="flex flex-col gap-0.5">
            <p className="text-muted-foreground px-2.5 pb-1 text-[10px] font-semibold tracking-[0.12em] uppercase">
              {group.group}
            </p>
            {group.items.map((item) => {
              const active = isActive(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'group relative flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm font-medium transition-colors duration-150',
                    active
                      ? 'bg-primary/10 text-primary'
                      : 'text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                  )}
                >
                  <span
                    className={cn(
                      'bg-primary absolute top-1/2 -left-3 h-5 w-1 -translate-y-1/2 rounded-r-full transition-opacity',
                      active ? 'opacity-100' : 'opacity-0'
                    )}
                  />
                  <item.icon
                    className={cn(
                      'size-[1.05rem] shrink-0',
                      active ? 'text-primary' : 'text-muted-foreground group-hover:text-current'
                    )}
                  />
                  <span className="truncate">{item.name}</span>
                </Link>
              )
            })}
          </div>
        ))}
      </nav>

      <div className="border-sidebar-border mt-2 flex items-center gap-2 border-t p-3">
        <span className="bg-primary/10 text-primary flex size-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold">
          {initials(email)}
        </span>
        <span className="min-w-0 flex-1 truncate text-xs" title={email || undefined}>
          {email}
        </span>
        <ThemeToggle />
        <LogoutButton />
      </div>
    </aside>
  )
}

export function MobileNav() {
  const isActive = useActive()
  return (
    <nav
      aria-label="Main"
      className="border-border bg-background/90 fixed inset-x-0 bottom-0 z-40 flex border-t pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      {FLAT_NAV.map((item) => {
        const active = isActive(item.href)
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'flex flex-1 flex-col items-center gap-1 py-2.5 text-[10px] font-medium transition-colors',
              active ? 'text-primary' : 'text-muted-foreground'
            )}
          >
            <span
              className={cn(
                'flex size-8 items-center justify-center rounded-xl transition-colors',
                active && 'bg-primary/10'
              )}
            >
              <item.icon className="size-[1.15rem]" />
            </span>
            {item.name.split(' ')[0]}
          </Link>
        )
      })}
    </nav>
  )
}

export function MobileHeader({ email }: { email?: string | null }) {
  return (
    <header className="border-border bg-background/90 sticky top-0 z-30 flex items-center gap-3 border-b px-4 py-2.5 backdrop-blur-md md:hidden">
      <Link href="/dashboard" className="flex items-center gap-2">
        <Image alt="Perfectest CV logo" src={logo} className="size-8" />
        <span className="text-sm font-semibold">Perfectest CV</span>
      </Link>
      <div className="ml-auto flex items-center gap-1">
        <Button
          size="icon-sm"
          variant="ghost"
          aria-label="New resume"
          render={<Link href="/templates" />}
        >
          <Plus className="size-4" />
        </Button>
        <ThemeToggle />
        <span className="sr-only">{email}</span>
        <LogoutButton />
      </div>
    </header>
  )
}

export function SidebarPage({
  children,
  email,
}: {
  children: React.ReactNode
  email?: string | null
}) {
  return (
    <div className="flex min-h-dvh">
      <Sidebar email={email} />
      <div className="flex min-w-0 flex-1 flex-col">
        <MobileHeader email={email} />
        <main className="min-w-0 flex-1 overflow-x-hidden px-4 pt-5 pb-24 md:px-7 md:pt-7 md:pb-8">
          <div className="mx-auto w-full max-w-[1500px]">{children}</div>
        </main>
      </div>
      <MobileNav />
    </div>
  )
}

export function SidebarNavButton({ href, children }: { href: string; children: React.ReactNode }) {
  return <Button render={<Link href={href} />}>{children}</Button>
}
