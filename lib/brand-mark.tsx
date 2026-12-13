import { BRAND } from '@/lib/brand'

export function BrandMark({ size }: { size: number }) {
  const pageWidth = Math.round(size * 0.5)
  const pageHeight = Math.round(size * 0.62)
  const rule = Math.max(3, Math.round(size * 0.04))

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.226),
        background: BRAND.ink,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          width: pageWidth,
          height: pageHeight,
          background: BRAND.paper,
          borderRadius: Math.round(size * 0.05),
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          paddingLeft: Math.round(size * 0.08),
          gap: Math.round(size * 0.045),
        }}
      >
        <div
          style={{
            width: Math.round(pageWidth * 0.62),
            height: rule,
            borderRadius: rule,
            background: BRAND.ink,
          }}
        />
        <div
          style={{
            width: Math.round(pageWidth * 0.44),
            height: Math.max(2, Math.round(rule * 0.7)),
            borderRadius: rule,
            background: BRAND.rule,
          }}
        />
      </div>
    </div>
  )
}
