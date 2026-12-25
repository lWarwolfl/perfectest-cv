export type DashboardRecentItem = {
  id: string
  title: string
  kind: 'resume' | 'letter'
  href: string
  updatedAt: number
}

export type DashboardStage = {
  name: string
  count: number
}

export type DashboardDay = {
  day: string
  resumes: number
  letters: number
}

export type DashboardData = {
  name: string
  resumeCount: number
  letterCount: number
  jobCount: number
  stages: DashboardStage[]
  recent: DashboardRecentItem[]
  docsByDay: DashboardDay[]
  resumeOptions: { id: string; title: string }[]
}

export type DashboardViewProps = {
  data: DashboardData
}
