import { BRAND } from '@/lib/brand'

export function BrandMark({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 512 512">
      <rect width="512" height="512" rx="156" fill={BRAND.ink} />
      <g fill="none" stroke={BRAND.paper} strokeWidth="72" strokeLinecap="round">
        <circle cx="254" cy="228" r="108" />
        <path d="M146 228V404" />
      </g>
    </svg>
  )
}
