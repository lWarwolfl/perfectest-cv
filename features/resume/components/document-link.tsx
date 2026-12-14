import { ExternalLink, Link as LinkIcon } from 'lucide-react'
import type { Customization } from '../types'

export function DocumentLink({
  label,
  href,
  links,
  accent,
  showIcon = true,
}: {
  label: string
  href: string
  links: Customization['links']
  accent: string
  showIcon?: boolean
}) {
  const Icon = links.iconType === 'link' ? LinkIcon : ExternalLink
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      style={{
        color: links.useAccent ? accent : 'inherit',
        textDecoration: links.underline ? 'underline' : 'none',
      }}
    >
      {label}
      {showIcon && links.icon && (
        <Icon
          style={{
            display: 'inline-flex',
            width: '0.85em',
            height: '0.85em',
            verticalAlign: '-0.16em',
            marginLeft: '2px',
          }}
        />
      )}
    </a>
  )
}
