import { redirect } from 'next/navigation'
import { FileText, LayoutTemplate, SquareKanban } from 'lucide-react'
import { getCurrentUser } from '@/lib/auth/server'
import { AuthBrand } from '@/features/auth/components/auth-brand'

const highlights = [
  {
    icon: FileText,
    title: 'Resumes and cover letters',
    body: 'Write both from one editor and see the finished page as you type.',
  },
  {
    icon: LayoutTemplate,
    title: 'Professional templates',
    body: 'Start from a template, then adjust fonts, colors and spacing.',
  },
  {
    icon: SquareKanban,
    title: 'Application tracker',
    body: 'Keep every application and its status on a single board.',
  },
]

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser()
  if (user) redirect('/dashboard')

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <aside className="bg-muted/40 hidden flex-col border-r p-10 lg:flex xl:p-14">
        <AuthBrand />
        <div className="my-auto max-w-md space-y-8 py-12">
          <h2 className="text-[1.75rem] leading-tight font-semibold tracking-tight">
            Build the perfect application, every time
          </h2>
          <ul className="space-y-5">
            {highlights.map(({ icon: Icon, title, body }) => (
              <li key={title} className="flex gap-3">
                <span className="bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-lg">
                  <Icon className="size-4" />
                </span>
                <div>
                  <p className="text-sm font-medium">{title}</p>
                  <p className="text-muted-foreground text-sm">{body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </aside>
      <main className="flex items-center justify-center px-4 py-10 sm:px-6">{children}</main>
    </div>
  )
}
