import { ImageResponse } from 'next/og'
import { BRAND } from '@/lib/brand'
import { BrandMark } from '@/lib/brand-mark'

export const alt = 'Perfectest CV — resumes, cover letters, and a job tracker'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          background: BRAND.paper,
          padding: '72px 80px',
        }}
      >
        <BrandMark size={168} />
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            marginLeft: 48,
            maxWidth: 760,
          }}
        >
          <div
            style={{
              fontSize: 68,
              fontWeight: 600,
              letterSpacing: -1.6,
              color: BRAND.text,
              lineHeight: 1.05,
            }}
          >
            Perfectest CV
          </div>
          <div
            style={{
              marginTop: 18,
              fontSize: 30,
              lineHeight: 1.35,
              color: BRAND.muted,
            }}
          >
            Resumes, cover letters, and the jobs you are tracking.
          </div>
        </div>
      </div>
    ),
    { ...size }
  )
}
