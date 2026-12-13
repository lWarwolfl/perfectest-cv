import { ExternalLink, Link as LinkIcon } from 'lucide-react'
import type { Customization } from '../types'

export function DocumentLink({
  label,
  href,
  links,
  accent,
}: {
  label: string
  href: string
  links: Customization['links']
  accent: string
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
      {links.icon && (
        <Icon
          style={{
            display: 'inline',
            width: '0.85em',
            height: '0.85em',
            verticalAlign: 'baseline',
            marginLeft: '2px',
          }}
        />
      )}
    </a>
  )
}
