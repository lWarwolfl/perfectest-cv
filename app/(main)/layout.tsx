import { getCurrentUser } from '@/lib/auth/server'
import { SidebarPage } from '@/components/layout/sidebar'
import { DashboardThemeProvider } from '@/features/dashboard/themes/theme-selector'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser()
  return (
    <DashboardThemeProvider>
      <SidebarPage email={user?.email}>{children}</SidebarPage>
    </DashboardThemeProvider>
  )
}
