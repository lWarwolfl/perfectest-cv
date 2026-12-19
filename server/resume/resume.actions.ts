'use server'

import { db } from '@/drizzle'
import { Resume, ResumeSection, ResumeEntry } from '@/drizzle/schema'
import { getCurrentUser } from '@/lib/auth/server'
import { and, asc, count, desc, eq, ilike, inArray } from 'drizzle-orm'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { SECTION_LABELS, SECTION_ICONS, defaultEntryData } from '@/features/resume/defaults'
import { normalizeCustomization } from '@/features/resume/customization'
import type {
  TSection,
  TEntry,
  Customization,
  PersonalDetails,
  EntryData,
  SectionType,
} from '@/features/resume/types'

export async function requireUser() {
  const user = await getCurrentUser()
  if (!user) redirect('/auth/signin')
  return user
}

async function requireOwnedResume(resumeId: string) {
  const user = await requireUser()
  const [resume] = await db
    .select()
    .from(Resume)
    .where(and(eq(Resume.id, resumeId), eq(Resume.userId, user.id)))
  if (!resume) throw new Error('Resume not found')
  return resume
}

async function requireOwnedSection(sectionId: string) {
  await requireUser()
  const [section] = await db.query.ResumeSection.findMany({
    where: eq(ResumeSection.id, sectionId),
    with: { resume: true },
    limit: 1,
  })
  if (!section) throw new Error('Section not found')
  return section
}

async function requireOwnedEntry(entryId: string) {
  await requireUser()
  const [entry] = await db.query.ResumeEntry.findMany({
    where: eq(ResumeEntry.id, entryId),
    with: { section: { with: { resume: true } } },
    limit: 1,
  })
  if (!entry) throw new Error('Entry not found')
  return entry
}

export async function getResumeDocumentAction(resumeId: string) {
  const user = await requireUser()
  const [resume] = await db
    .select()
    .from(Resume)
    .where(and(eq(Resume.id, resumeId), eq(Resume.userId, user.id)))
  if (!resume) return null
  const sections = await db.query.ResumeSection.findMany({
    where: eq(ResumeSection.resumeId, resumeId),
    orderBy: [asc(ResumeSection.order), asc(ResumeSection.createdAt)],
  })
  const sectionIds = sections.map((s) => s.id)
  const entries = sectionIds.length
    ? await db.query.ResumeEntry.findMany({
        where: inArray(ResumeEntry.sectionId, sectionIds),
        orderBy: [asc(ResumeEntry.order), asc(ResumeEntry.createdAt)],
      })
    : []
  const entriesBySection = new Map<string, TEntry[]>()
  for (const e of entries) {
    const list = entriesBySection.get(e.sectionId) || []
    list.push(e as TEntry)
    entriesBySection.set(e.sectionId, list)
  }
  const doc: TSection[] = sections.map((s) => ({ ...s, entries: entriesBySection.get(s.id) || [] }))
  return { resume, sections: doc }
}
export type TResumeDocument = NonNullable<Awaited<ReturnType<typeof getResumeDocumentAction>>>

async function seedDefaultSections(resumeId: string) {
  const seedTypes: SectionType[] = ['profile', 'work', 'education', 'skill']
  await db.insert(ResumeSection).values(
    seedTypes.map((t, i) => ({
      resumeId,
      order: i,
      sectionType: t,
      displayName: SECTION_LABELS[t],
      iconKey: SECTION_ICONS[t],
    }))
  )
}

export async function createResumeAction(title?: string) {
  const user = await requireUser()
  const [resume] = await db
    .insert(Resume)
    .values({ userId: user.id, ...(title ? { title } : {}) })
    .returning()
  await seedDefaultSections(resume.id)
  return resume
}

const ADJETIVES = [
  'Swift',
  'Bold',
  'Clear',
  'Prime',
  'Nova',
  'Bright',
  'Keen',
  'Sharp',
  'Vivid',
  'Stark',
]
const NOUNS = ['Resume', 'Draft', 'Profile', 'Story', 'Pitch', 'Resume', 'Candidacy']

function randomResumeTitle(templateName: string) {
  const pick = <T>(a: T[]) => a[Math.floor(Math.random() * a.length)]
  return `${templateName.split(' ')[0]} ${pick(ADJETIVES)} ${pick(NOUNS)}`
}

export async function createResumeFromTemplateAction(templateId: string) {
  const user = await requireUser()
  const { RESUME_TEMPLATES } = await import('@/features/resume/templates')
  const template = RESUME_TEMPLATES.find((t) => t.id === templateId)
  if (!template) throw new Error('Template not found')

  const [resume] = await db
    .insert(Resume)
    .values({
      userId: user.id,
      title: randomResumeTitle(template.name),
      personalDetails: template.personalDetails,
      customization: template.customization,
    })
    .returning()

  const inserted = await db
    .insert(ResumeSection)
    .values(
      template.sections.map((s, i) => ({
        resumeId: resume.id,
        order: i,
        sectionType: s.sectionType,
        displayName: s.displayName,
        iconKey: s.iconKey,
      }))
    )
    .returning()
  const rows = template.sections.flatMap((s, i) =>
    s.entries.map((e, j) => ({ sectionId: inserted[i].id, order: j, data: e as EntryData }))
  )
  if (rows.length) await db.insert(ResumeEntry).values(rows)
  return resume
}

export async function duplicateResumeAction(resumeId: string) {
  const user = await requireUser()
  const [resume] = await db
    .select()
    .from(Resume)
    .where(and(eq(Resume.id, resumeId), eq(Resume.userId, user.id)))
  if (!resume) throw new Error('Resume not found')
  const sections = await db.query.ResumeSection.findMany({
    where: eq(ResumeSection.resumeId, resumeId),
    with: { entries: true },
    orderBy: [asc(ResumeSection.order), asc(ResumeSection.createdAt)],
  })
  const [copy] = await db
    .insert(Resume)
    .values({
      userId: user.id,
      title: `${resume.title} (copy)`,
      personalDetails: resume.personalDetails,
      customization: resume.customization,
      lng: resume.lng,
      tags: resume.tags,
    })
    .returning()
  const newSections = await db
    .insert(ResumeSection)
    .values(
      sections.map((s) => ({
        resumeId: copy.id,
        order: s.order,
        sectionType: s.sectionType,
        displayName: s.displayName,
        iconKey: s.iconKey,
        hidden: s.hidden,
      }))
    )
    .returning()
  const entryRows = sections.flatMap((s, i) =>
    s.entries.map((e, j) => ({
      sectionId: newSections[i].id,
      order: j,
      hidden: e.hidden,
      data: e.data,
    }))
  )
  if (entryRows.length) await db.insert(ResumeEntry).values(entryRows)
  return copy
}

export async function deleteResumeAction(resumeId: string) {
  const user = await requireUser()
  await db.delete(Resume).where(and(eq(Resume.id, resumeId), eq(Resume.userId, user.id)))
}

export async function renameResumeAction(resumeId: string, title: string) {
  await requireOwnedResume(resumeId)
  await db.update(Resume).set({ title }).where(eq(Resume.id, resumeId))
}

export async function saveResumePersonalDetailsAction(
  resumeId: string,
  personalDetails: PersonalDetails
) {
  await requireOwnedResume(resumeId)
  await db.update(Resume).set({ personalDetails }).where(eq(Resume.id, resumeId))
}

export async function saveResumeCustomizationAction(
  resumeId: string,
  customization: Customization
) {
  await requireOwnedResume(resumeId)
  await db
    .update(Resume)
    .set({ customization: normalizeCustomization(customization) })
    .where(eq(Resume.id, resumeId))
}

export async function saveSectionMetaAction(
  sectionId: string,
  patch: Partial<Pick<TSection, 'displayName' | 'iconKey' | 'hidden' | 'order'>>
) {
  await requireOwnedSection(sectionId)
  await db.update(ResumeSection).set(patch).where(eq(ResumeSection.id, sectionId))
}

export async function reorderSectionsAction(resumeId: string, sectionIds: string[]) {
  await requireOwnedResume(resumeId)
  await Promise.all(
    sectionIds.map((id, i) =>
      db.update(ResumeSection).set({ order: i }).where(eq(ResumeSection.id, id))
    )
  )
}

export async function addSectionAction(resumeId: string, sectionType: SectionType) {
  await requireOwnedResume(resumeId)
  const existing = await db.query.ResumeSection.findMany({
    where: eq(ResumeSection.resumeId, resumeId),
  })
  const [section] = await db
    .insert(ResumeSection)
    .values({
      resumeId,
      order: existing.length,
      sectionType,
      displayName: SECTION_LABELS[sectionType],
      iconKey: SECTION_ICONS[sectionType],
    })
    .returning()
  const [entry] = await db
    .insert(ResumeEntry)
    .values({ sectionId: section.id, order: 0, data: defaultEntryData(sectionType) })
    .returning()
  return { section, entry }
}

export async function saveSectionDraftAction(
  resumeId: string,
  section: Pick<TSection, 'id' | 'sectionType' | 'order'>,
  entryId: string
) {
  await requireOwnedResume(resumeId)
  if (!(section.sectionType in SECTION_LABELS)) throw new Error('Invalid section type')
  await db.transaction(async (tx) => {
    await tx
      .insert(ResumeSection)
      .values({
        ...section,
        resumeId,
        displayName: SECTION_LABELS[section.sectionType],
        iconKey: SECTION_ICONS[section.sectionType],
      })
      .onConflictDoNothing()
    const saved = await tx.query.ResumeSection.findFirst({
      where: eq(ResumeSection.id, section.id),
    })
    if (!saved || saved.resumeId !== resumeId) throw new Error('Section not found')
    await tx
      .insert(ResumeEntry)
      .values({
        id: entryId,
        sectionId: section.id,
        order: 0,
        data: defaultEntryData(section.sectionType),
      })
      .onConflictDoNothing()
    const entry = await tx.query.ResumeEntry.findFirst({ where: eq(ResumeEntry.id, entryId) })
    if (!entry || entry.sectionId !== section.id) throw new Error('Entry not found')
  })
}

export async function saveEntryDraftAction(sectionId: string, entry: Pick<TEntry, 'id' | 'order'>) {
  const section = await requireOwnedSection(sectionId)
  await requireOwnedResume(section.resumeId)
  await db
    .insert(ResumeEntry)
    .values({
      ...entry,
      sectionId,
      data: defaultEntryData(section.sectionType),
    })
    .onConflictDoNothing()
  const saved = await db.query.ResumeEntry.findFirst({ where: eq(ResumeEntry.id, entry.id) })
  if (!saved || saved.sectionId !== sectionId) throw new Error('Entry not found')
}

export async function deleteSectionAction(sectionId: string) {
  await requireOwnedSection(sectionId)
  await db.delete(ResumeSection).where(eq(ResumeSection.id, sectionId))
}

export async function addEntryAction(sectionId: string) {
  const section = await requireOwnedSection(sectionId)
  const existing = await db.query.ResumeEntry.findMany({
    where: eq(ResumeEntry.sectionId, sectionId),
  })
  const [entry] = await db
    .insert(ResumeEntry)
    .values({ sectionId, order: existing.length, data: defaultEntryData(section.sectionType) })
    .returning()
  return entry as TEntry
}

export async function updateEntryDataAction(entryId: string, data: EntryData) {
  await requireOwnedEntry(entryId)
  await db.update(ResumeEntry).set({ data }).where(eq(ResumeEntry.id, entryId))
}

export async function updateEntryMetaAction(
  entryId: string,
  patch: Partial<Pick<TEntry, 'hidden' | 'order'>>
) {
  await requireOwnedEntry(entryId)
  await db.update(ResumeEntry).set(patch).where(eq(ResumeEntry.id, entryId))
}

export async function reorderEntriesAction(sectionId: string, entryIds: string[]) {
  await requireOwnedSection(sectionId)
  await Promise.all(
    entryIds.map((id, i) => db.update(ResumeEntry).set({ order: i }).where(eq(ResumeEntry.id, id)))
  )
}

export async function deleteEntryAction(entryId: string) {
  await requireOwnedEntry(entryId)
  await db.delete(ResumeEntry).where(eq(ResumeEntry.id, entryId))
}

export async function applyResumeTemplateAction(resumeId: string, templateId: string) {
  await requireOwnedResume(resumeId)
  const { RESUME_TEMPLATES } = await import('@/features/resume/templates')
  const template = RESUME_TEMPLATES.find((t) => t.id === templateId)
  if (!template) throw new Error('Template not found')
  await db.delete(ResumeSection).where(eq(ResumeSection.resumeId, resumeId))
  await seedDefaultSections(resumeId)
  await db
    .update(Resume)
    .set({ customization: template.customization })
    .where(eq(Resume.id, resumeId))
  return template
}

export async function setResumeShareAction(resumeId: string, live: boolean) {
  const user = await requireUser()
  const resume = await db.query.Resume.findFirst({
    where: (t, { and }) => and(eq(t.id, resumeId), eq(t.userId, user.id)),
  })
  if (!resume) throw new Error('Resume not found')
  const token = live ? crypto.randomUUID() : null
  await db
    .update(Resume)
    .set({ webResumeLive: live, webToken: token })
    .where(eq(Resume.id, resumeId))
  if (resume.webToken) revalidatePath(`/share/resume/${resume.webToken}`)
  if (token) revalidatePath(`/share/resume/${token}`)
  return { live, token }
}

export async function getPublicResumeAction(shareCode: string) {
  const resume = await db.query.Resume.findFirst({
    where: (t, { eq, and }) => and(eq(t.webToken, shareCode), eq(t.webResumeLive, true)),
  })
  return resume
}

export async function listResumesAction() {
  const user = await requireUser()
  return db.query.Resume.findMany({
    where: eq(Resume.userId, user.id),
    orderBy: [desc(Resume.updatedAt)],
    columns: {
      id: true,
      title: true,
      createdAt: true,
      updatedAt: true,
      webResumeLive: true,
      lng: true,
      tags: true,
      order: true,
      feedbackEnabled: true,
    },
  })
}
export type TListResumesAction = Awaited<ReturnType<typeof listResumesAction>>

export async function listResumePreviewsAction({ page = 1, limit = 6, query = '' } = {}) {
  const user = await requireUser()
  const q = query.trim().replace(/[\\%_]/g, (m) => `\\${m}`)
  const filter = q
    ? and(eq(Resume.userId, user.id), ilike(Resume.title, `%${q}%`))
    : eq(Resume.userId, user.id)
  const [{ count: totalCount }] = await db.select({ count: count() }).from(Resume).where(filter)
  const pagination = {
    page,
    totalPages: Math.max(1, Math.ceil(totalCount / limit)),
    limit,
  }
  const resumes = await db.query.Resume.findMany({
    where: filter,
    orderBy: [desc(Resume.updatedAt)],
    columns: {
      id: true,
      title: true,
      updatedAt: true,
      webResumeLive: true,
      personalDetails: true,
      customization: true,
    },
    limit,
    offset: (page - 1) * limit,
  })
  if (!resumes.length) return { resumes: [], pagination }
  const ids = resumes.map((r) => r.id)
  const sections = await db.query.ResumeSection.findMany({
    where: inArray(ResumeSection.resumeId, ids),
    orderBy: [asc(ResumeSection.order), asc(ResumeSection.createdAt)],
  })
  const sectionIds = sections.map((s) => s.id)
  const entries = sectionIds.length
    ? await db.query.ResumeEntry.findMany({
        where: inArray(ResumeEntry.sectionId, sectionIds),
        orderBy: [asc(ResumeEntry.order), asc(ResumeEntry.createdAt)],
      })
    : []
  const entriesBySection = new Map<string, TEntry[]>()
  for (const e of entries) {
    const list = entriesBySection.get(e.sectionId) || []
    list.push(e as TEntry)
    entriesBySection.set(e.sectionId, list)
  }
  const sectionsByResume = new Map<string, TSection[]>()
  for (const s of sections) {
    const list = sectionsByResume.get(s.resumeId) || []
    list.push({ ...s, entries: entriesBySection.get(s.id) || [] })
    sectionsByResume.set(s.resumeId, list)
  }
  return {
    resumes: resumes.map((r) => ({
      id: r.id,
      title: r.title,
      updatedAt: r.updatedAt,
      webResumeLive: r.webResumeLive,
      doc: {
        sections: sectionsByResume.get(r.id) ?? [],
        personalDetails: r.personalDetails ?? null,
        customization: r.customization ?? null,
      },
    })),
    pagination,
  }
}
export type TListResumePreviewsAction = Awaited<ReturnType<typeof listResumePreviewsAction>>

export async function getResumeAction(id: string) {
  const user = await requireUser()
  const resume = await db.query.Resume.findFirst({
    where: (t, { eq, and }) => and(eq(t.id, id), eq(t.userId, user.id)),
  })
  if (!resume) redirect('/dashboard')
  return resume
}

export async function syncFlowcvResumeAction(resumeId: string, flowcvUrl: string) {
  const user = await requireUser()
  const owned = await db.query.Resume.findFirst({
    where: (t, { eq, and }) => and(eq(t.id, resumeId), eq(t.userId, user.id)),
  })
  if (!owned) throw new Error('Resume not found')

  const { fetchFlowcvResume, flowcvToPersonalDetails, flowcvToEntryData } =
    await import('@/lib/flowcv')
  const data = await fetchFlowcvResume(flowcvUrl)

  await db
    .update(Resume)
    .set({ personalDetails: flowcvToPersonalDetails(data, owned.personalDetails) })
    .where(eq(Resume.id, resumeId))

  const syncedTypes = ['profile', 'work', 'education', 'skill', 'language', 'project']
  const existing = await db.query.ResumeSection.findMany({
    where: eq(ResumeSection.resumeId, resumeId),
    with: { entries: true },
  })
  for (const s of existing.filter((s) => syncedTypes.includes(s.sectionType))) {
    await db.delete(ResumeSection).where(eq(ResumeSection.id, s.id))
  }
  const mapped = flowcvToEntryData(data)
  const remaining = existing.filter((s) => !syncedTypes.includes(s.sectionType))
  let order = remaining.length
  const inserted = mapped.length
    ? await db
        .insert(ResumeSection)
        .values(
          mapped.map((sec) => ({
            resumeId,
            order: order++,
            sectionType: sec.sectionType,
            displayName: SECTION_LABELS[sec.sectionType],
            iconKey: SECTION_ICONS[sec.sectionType],
          }))
        )
        .returning()
    : []
  const entryRows = mapped.flatMap((sec, i) =>
    sec.entries.map((entryData, j) => ({ sectionId: inserted[i].id, order: j, data: entryData }))
  )
  if (entryRows.length) await db.insert(ResumeEntry).values(entryRows)
  revalidatePath(`/resumes/${resumeId}`)
  revalidatePath('/resumes')
  return { ok: true, synced: mapped.map((s) => s.sectionType) }
}
