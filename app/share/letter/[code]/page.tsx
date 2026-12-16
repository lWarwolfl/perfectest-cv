import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { getPublicLetterAction } from '@/server/letter/letter.actions'
import { LetterRenderer } from '@/features/letter/components/letter-renderer'
import { normalizeLetterDesign } from '@/features/letter/types'
import { pageDims } from '@/lib/page'
import { SharedDocument } from '@/components/common/shared-document'
import type { LetterDesign } from '@/features/letter/types'

interface SharePageProps {
  params: Promise<{ code: string }>
}

export const revalidate = 86400

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: SharePageProps): Promise<Metadata> {
  const { code } = await params
  const letter = await getPublicLetterAction(code)
  return { title: `${letter?.title || 'Cover letter'} - Perfectest CV` }
}

export default async function SharedLetterPage({ params }: SharePageProps) {
  const { code } = await params
  const letter = await getPublicLetterAction(code)
  if (!letter) notFound()

  const design = normalizeLetterDesign(letter.design as LetterDesign | null)
  const { widthMm } = pageDims(
    design.customization.regional?.pageFormat === 'US Letter' ? 'US Letter' : 'A4'
  )

  return (
    <SharedDocument
      title={letter.title || 'Cover letter'}
      kind="Cover letter"
      pageFormat={design.customization.regional?.pageFormat || 'A4'}
      width={widthMm * (794 / 210)}
    >
      <LetterRenderer form={letter} design={design} fit />
    </SharedDocument>
  )
}
