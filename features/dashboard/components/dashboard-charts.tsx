'use client'

import { useState } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, XAxis } from 'recharts'
import type { LegendPayload } from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'

const CHART_COLORS = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
  'var(--chart-5)',
]

const docConfig = {
  resumes: { label: 'Resumes', color: 'var(--chart-1)' },
  letters: { label: 'Cover Letters', color: 'var(--chart-3)' },
} satisfies ChartConfig

export function DashboardCharts({
  docsByDay,
  jobStatus,
}: {
  docsByDay: { day: string; resumes: number; letters: number }[]
  jobStatus: { name: string; count: number; color?: string }[]
}) {
  const [hiddenJobs, setHiddenJobs] = useState<Record<string, boolean>>({})
  const [hiddenDocs, setHiddenDocs] = useState<Record<string, boolean>>({})

  const toggle = (current: Record<string, boolean>, item: LegendPayload) => {
    const key = String(item.dataKey ?? item.value ?? '')
    if (!key) return current
    return { ...current, [key]: !current[key] }
  }

  const pieData = jobStatus.map((stage, index) => ({
    ...stage,
    count: hiddenJobs[stage.name] ? 0 : stage.count,
    inactive: Boolean(hiddenJobs[stage.name]),
    fill: CHART_COLORS[index % CHART_COLORS.length],
  }))

  const jobConfig = Object.fromEntries(
    pieData.map((stage) => [stage.name, { label: stage.name, color: stage.fill }])
  ) satisfies ChartConfig

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Job applications</CardTitle>
          <CardDescription>Status of every job on your tracker board</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={jobConfig} className="mx-auto aspect-square max-h-[260px]">
            <PieChart>
              <ChartTooltip content={<ChartTooltipContent hideLabel />} />
              <Pie data={pieData} dataKey="count" nameKey="name" innerRadius={60} strokeWidth={4}>
                {pieData.map((stage) => (
                  <Cell key={stage.name} fill={stage.fill} />
                ))}
              </Pie>
              <ChartLegend
                content={<ChartLegendContent nameKey="name" />}
                onClick={(item) => setHiddenJobs((current) => toggle(current, item))}
              />
            </PieChart>
          </ChartContainer>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Documents</CardTitle>
          <CardDescription>
            Resumes and cover letters created per day, last 7 active days
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={docConfig} className="h-[260px] w-full">
            <BarChart accessibilityLayer data={docsByDay}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="day"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={20}
              />
              <ChartTooltip content={<ChartTooltipContent hideLabel />} />
              <ChartLegend
                content={<ChartLegendContent />}
                onClick={(item) => setHiddenDocs((current) => toggle(current, item))}
              />
              <Bar
                dataKey="resumes"
                fill="var(--chart-1)"
                radius={4}
                barSize={14}
                hide={Boolean(hiddenDocs.resumes)}
              />
              <Bar
                dataKey="letters"
                fill="var(--chart-3)"
                radius={4}
                barSize={14}
                hide={Boolean(hiddenDocs.letters)}
              />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  )
}
