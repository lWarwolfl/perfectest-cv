'use client'

import { useContext } from 'react'
import type { ComponentType } from 'react'
import { CurrentDashboard } from '@/features/dashboard/themes/current-dashboard'
import { BentoDashboard } from '@/features/dashboard/themes/bento-dashboard'
import { ConsoleDashboard } from '@/features/dashboard/themes/console-dashboard'
import { LedgerDashboard } from '@/features/dashboard/themes/ledger-dashboard'
import { ThemeSelector, DashboardThemeContext } from '@/features/dashboard/themes/theme-selector'
import type { DashboardData, DashboardViewProps } from '@/features/dashboard/themes/types'
import type { ThemeId } from '@/features/dashboard/themes/themes'

const LAYOUTS: Record<ThemeId, ComponentType<DashboardViewProps>> = {
  current: CurrentDashboard,
  bento: BentoDashboard,
  console: ConsoleDashboard,
  ledger: LedgerDashboard,
}

export function DashboardExperience({ data }: { data: DashboardData }) {
  const context = useContext(DashboardThemeContext)
  const theme = context?.theme ?? 'current'
  const Layout = LAYOUTS[theme]

  return (
    <div className="dashboard-experience">
      <Layout data={data} />
      <ThemeSelector className="mt-5" />
    </div>
  )
}
