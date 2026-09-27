import {
  Award,
  BookOpen,
  BookOpenCheck,
  BriefcaseBusiness,
  Code,
  FolderOpen,
  Globe,
  GraduationCap,
  Heart,
  Quote,
  SquarePen,
  Star,
  Trophy,
  UserRound,
  Users,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { SectionType } from '@/features/resume/types'

export const SECTION_ICONS: Record<SectionType, LucideIcon> = {
  profile: UserRound,
  work: BriefcaseBusiness,
  education: GraduationCap,
  skill: Code,
  language: Globe,
  interest: Heart,
  project: FolderOpen,
  certificate: Award,
  publication: BookOpen,
  organisation: Users,
  course: BookOpenCheck,
  award: Trophy,
  reference: Quote,
  declaration: SquarePen,
  custom: Star,
}
