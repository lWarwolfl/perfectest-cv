import { format } from 'date-fns'

import type {
  Customization,
  DateObject,
  HeadingStyle,
  PersonalDetails,
  SectionDisplay,
  TEntry,
  TSection,
  WorkEntry,
} from '@/features/resume/types'
import {
  SECTION_LABELS,
  DEFAULT_CUSTOMIZATION,
  EMPTY_PERSONAL_DETAILS,
} from '@/features/resume/defaults'
import { SECTION_ICONS } from '@/features/resume/section-icons'
import { fontCss } from '@/features/resume/fonts'
import { Paginated } from '@/components/common/paginated'
import { ExternalLink, Link as LinkIcon, Mail, Phone, Globe, AtSign, MapPin } from 'lucide-react'

export const PAGE_PX = {
  A4: { width: 794, height: 1123 },
  'US Letter': { width: 816, height: 1056 },
} as const

const CONTACT_ICONS: Record<string, typeof Mail> = {
  displayEmail: Mail,
  email: Mail,
  phone: Phone,
  address: MapPin,
  website: Globe,
  linkedIn: AtSign,
  github: LinkIcon,
}

const SIZE_PX = { xs: 58, s: 77, m: 96, l: 115, xl: 134 } as const

function iconWrapCls(
  style: Customization['header']['iconStyle'],
  accent: string,
  text: string,
  useAccent: boolean,
  frame?: Customization['header']['iconFrame'],
  frameStyle?: Customization['header']['iconFrameStyle']
) {
  const c = useAccent ? accent : text
  if (frame && frame !== 'none') {
    const radius = frame === 'circle' ? '9999px' : frame === 'square' ? '2px' : '7px'
    return frameStyle === 'outline'
      ? { border: `1px solid ${c}`, color: c, borderRadius: radius, padding: '4px' }
      : { background: c, color: '#ffffff', borderRadius: radius, padding: '3px' }
  }
  switch (style) {
    case 'filled-circle':
      return { background: c, color: '#ffffff', borderRadius: '9999px', padding: '3px' }
    case 'soft-badge':
      return {
        background: `color-mix(in srgb, ${c} 15%, transparent)`,
        color: c,
        borderRadius: '6px',
        padding: '3px',
      }
    case 'neutral-gray':
      return { color: '#9ca3af' }
    case 'primary-accent':
      return { color: c }
    default:
      return { color: useAccent ? accent : text }
  }
}

function dateStr(d: DateObject, dateDisplay: string) {
  if (!d) return ''
  if (d.hide) return ''
  if (d.onlyYear) return d.year || ''
  const y = Number(d.year)
  const m = Number(d.month)
  const hasDate = m >= 1 && m <= 12 && y > 0
  const pattern =
    dateDisplay === 'MM/YYYY' ? 'MM/yyyy' : dateDisplay === 'MMM YYYY' ? 'MMM yyyy' : 'yyyy'
  const main = hasDate ? format(new Date(y, m - 1, 1), pattern) : d.year || ''
  if (d.ongoing) return `${main} ${d.customOngoingWord || 'present'}`.trim()
  return main
}

function formatDateRange(start: DateObject, end: DateObject, dateDisplay: string) {
  const s = dateStr(start, dateDisplay)
  const e = dateStr(end, dateDisplay)
  if (!s && !e) return ''
  return [s, e].filter(Boolean).join(' - ')
}

function colorStyle(customization: Customization) {
  const merged = {
    ...customization,
    colors: { ...DEFAULT_CUSTOMIZATION.colors, ...customization.colors },
  } as Customization
  const colors = merged.colors
  const basic = colors.basic
  const multi = colors.mode === 'advanced' ? colors.advanced.multi.light : basic.multi
  const accent =
    colors.mode === 'advanced'
      ? colors.advanced.single
      : basic.selected === 'multi'
        ? multi.accentColor
        : basic.single
  const text =
    colors.mode === 'advanced'
      ? multi.textColor
      : basic.selected === 'multi'
        ? multi.textColor
        : '#000000'
  const bg =
    colors.mode === 'advanced'
      ? multi.backgroundColor
      : basic.selected === 'multi'
        ? multi.backgroundColor
        : '#ffffff'
  const secondary = basic.secondary || `color-mix(in srgb, ${text} 55%, #888888)`
  return { accent, text, bg, secondary }
}

function dim(text: string) {
  return `color-mix(in srgb, ${text} 75%, transparent)`
}

function esc(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function DisplayList({
  display,
  items,
  accent,
  text,
  secondary,
  lh,
  listMarker,
}: {
  display: SectionDisplay
  items: { key: string; name: React.ReactNode; infoHtml?: string }[]
  accent: string
  text: string
  secondary: string
  lh: number
  listMarker: 'disc' | 'dash'
}) {
  const rows = display.rows ?? { spacing: 'spacious' as const, bullets: false }
  const subinfo = display.subinfo ?? ('colon' as const)
  const cols = [1, 2, 3, 4].includes(Number(display.grid?.columns))
    ? Number(display.grid.columns)
    : 2
  const infoText = (it: { infoHtml?: string }) =>
    (it.infoHtml || '')
      .replace(/<[^>]*>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
  const sub = (it: { infoHtml?: string }) => {
    const html = (it.infoHtml || '').trim()
    if (!html || !infoText(it)) return null
    const open = subinfo === 'colon' ? ': ' : subinfo === 'dash' ? ' - ' : '('
    const close = subinfo === 'bracket' ? ')' : ''
    return (
      <span style={{ color: secondary }}>
        {open}
        <span
          className={`resume-prose ${listMarker === 'dash' ? 'resume-list-dash' : ''}`}
          dangerouslySetInnerHTML={{ __html: html }}
        />
        {close}
      </span>
    )
  }
  if (display.selected === 'compact') {
    const sep = display.text === 'pipe' ? ' | ' : display.text === 'comma' ? ', ' : ' • '
    return (
      <div style={{ lineHeight: lh }}>
        {items.map((it, i) => (
          <span key={it.key}>
            {i > 0 && sep}
            {it.name}
            {sub(it)}
          </span>
        ))}
      </div>
    )
  }
  if (display.selected === 'bubble') {
    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', lineHeight: lh }}>
        {items.map((it) => (
          <span
            key={it.key}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              background: `color-mix(in srgb, ${accent} 8%, transparent)`,
              border: `1px solid ${dim(accent)}`,
              borderRadius: '9999px',
              padding: '1px 8px',
              fontSize: '0.9em',
            }}
          >
            {it.name}
            {sub(it)}
          </span>
        ))}
      </div>
    )
  }
  if (display.selected === 'grid') {
    return (
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
          gap: `${display.grid.gapY ?? 2}px ${display.grid.gapX ?? 12}px`,
          lineHeight: lh,
        }}
      >
        {items.map((it) => {
          const html = (it.infoHtml || '').trim()
          return (
            <div key={it.key} data-pb-item>
              <div style={{ fontWeight: 600 }}>{it.name}</div>
              {html && infoText(it) && (
                <div
                  className={`resume-prose ${listMarker === 'dash' ? 'resume-list-dash' : ''}`}
                  style={{ fontSize: '0.9em', color: secondary }}
                  dangerouslySetInnerHTML={{ __html: html }}
                />
              )}
            </div>
          )
        })}
      </div>
    )
  }
  const gap = rows.spacing === 'tight' ? '2px' : '6px'
  return (
    <div style={{ lineHeight: lh, display: 'flex', flexDirection: 'column', gap }}>
      {items.map((it) => (
        <div key={it.key} data-pb-item>
          {rows.bullets ? '• ' : ''}
          <span style={{ fontWeight: 600 }}>{it.name}</span>
          {sub(it)}
        </div>
      ))}
    </div>
  )
}

function headingCss(
  style: HeadingStyle,
  accent: string,
  text: string,
  useAccent: boolean
): React.CSSProperties {
  const c = useAccent ? accent : text
  switch (style) {
    case 'box':
      return { backgroundColor: c, color: '#ffffff', padding: '2px 8px', width: 'fit-content' }
    case 'thickShortUnderline':
      return {
        color: c,
        borderBottom: `4px solid ${c}`,
        width: 'fit-content',
        paddingBottom: '1px',
      }
    case 'topBottomLine':
      return {
        color: c,
        borderTop: `2px solid ${c}`,
        borderBottom: `2px solid ${c}`,
        padding: '2px 0',
      }
    case 'thinLine':
      return {
        color: c,
        borderBottom: `1px solid ${c}`,
        paddingBottom: '2px',
        letterSpacing: '0.04em',
      }
    case 'dottedLine':
      return {
        color: c,
        borderBottom: `2px dotted ${c}`,
        paddingBottom: '2px',
        width: 'fit-content',
      }
    case 'underline':
      return { color: c, textDecoration: 'underline', textUnderlineOffset: '3px' }
    case 'zigZagLine':
      return {
        color: c,
        textDecoration: 'underline wavy',
        textDecorationColor: c,
        textUnderlineOffset: '4px',
        width: 'fit-content',
      }
    case 'plain':
      return { color: c }
    case 'sideBar':
      return { color: c, borderLeft: `4px solid ${c}`, paddingLeft: '8px', width: 'fit-content' }
    case 'boxedOutline':
      return {
        color: c,
        border: `1.5px solid ${c}`,
        borderRadius: '3px',
        padding: '3px 8px',
        width: 'fit-content',
      }
    case 'doubleLine':
      return { color: c, borderBottom: `3px double ${c}`, paddingBottom: '2px' }
    case 'simple':
      return { color: c, fontWeight: 700 }
    default:
      return { color: c, borderBottom: `1px solid ${c}`, paddingBottom: '2px' }
  }
}

function linked(
  label: string,
  link: string,
  customization: Customization,
  accent: string,
  textColor: string
) {
  if (!link) return label
  const links = customization.links
  const style: React.CSSProperties = {
    color: links.useAccent ? accent : 'inherit',
    textDecoration: links.underline ? 'underline' : 'none',
  }
  const showIcon = links.icon
  const IconCmp = links.iconType === 'link' ? LinkIcon : ExternalLink
  return (
    <a href={link} target="_blank" rel="noreferrer" style={style}>
      {label}
      {showIcon && (
        <IconCmp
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

function hasHtml(s: string | undefined) {
  return Boolean(s && s.replace(/<[^>]*>/g, '').trim())
}

export function ResumeRenderer({
  personalDetails: rawPersonalDetails,
  sections,
  customization: rawCustomization,
  showPlaceholder = false,
  fit = false,
}: {
  personalDetails: PersonalDetails
  sections: TSection[]
  customization: Customization
  showPlaceholder?: boolean
  fit?: boolean
}) {
  const personalDetails = { ...EMPTY_PERSONAL_DETAILS, ...rawPersonalDetails }
  const customization = { ...DEFAULT_CUSTOMIZATION, ...rawCustomization } as Customization
  const colors = colorStyle(customization)
  const { header, layout, heading, spacing } = customization
  const fontFamily = fontCss(customization.font.fontFamily)
  const fs = Number(spacing.fontSize) * 0.5
  const lh = 1.2 + Number(spacing.lineHeight) * 0.1
  const entryGapPx = Number(spacing.entryGap ?? 4) * 2
  const listMarker = customization.regional.listMarker ?? 'disc'
  const ordered = [...sections].sort((a, b) => a.order - b.order)
  const page = PAGE_PX[customization.regional?.pageFormat === 'US Letter' ? 'US Letter' : 'A4']
  const sectionHeadings = customization.sectionHeadings || {}

  const detailLinks: Record<string, string> = {
    displayEmail: personalDetails.displayEmail ? personalDetails.emailLink || '' : '',
    phone: personalDetails.phone ? personalDetails.phoneLink || '' : '',
    website: personalDetails.websiteLink || personalDetails.website,
    linkedIn: personalDetails.social?.linkedIn?.link || '',
    github: personalDetails.social?.github?.link || '',
  }
  const detailChips = personalDetails.detailsOrder
    .filter((key) => !(personalDetails.hiddenDetails || []).includes(key))
    .map((key) => {
      if (key === 'linkedIn') return { key, text: personalDetails.social?.linkedIn?.display }
      if (key === 'github') return { key, text: personalDetails.social?.github?.display }
      const v = personalDetails[key as keyof PersonalDetails]
      return typeof v === 'string' && key !== 'photo' ? { key, text: v } : undefined
    })
    .filter((v): v is { key: string; text: string } => Boolean(v?.text))

  const isTwoCol = layout.selected === 'two'
  const detailsGap = {
    x: Number(customization.spacing.detailsGap ?? 12),
    y: Number(customization.spacing.detailsGapY ?? 2),
  }
  function entryMeta(dateText: string, locationText: string) {
    const el = customization.entryLayout || DEFAULT_CUSTOMIZATION.entryLayout
    const parts =
      el.dateLocationOrder === 'locationDate' ? [locationText, dateText] : [dateText, locationText]
    return parts.filter(Boolean).join(' | ')
  }
  function entryHead(title: React.ReactNode, meta: string) {
    const el = customization.entryLayout || DEFAULT_CUSTOMIZATION.entryLayout
    const mode = el.displayMode || 'dateLocationRight'
    const metaEl = meta ? (
      <span
        style={{
          fontSize: '0.85em',
          color: customization.applyAccentColor.dates ? colors.accent : colors.text,
          whiteSpace: mode === 'dateLocationLeft' ? undefined : 'nowrap',
        }}
      >
        {meta}
      </span>
    ) : null
    if (mode === 'dateLocationLeft') {
      return (
        <div style={{ display: 'flex', gap: `${el.metaGap ?? 10}px`, alignItems: 'baseline' }}>
          {metaEl && (
            <div style={{ flex: `0 0 ${el.metaWidth ?? 34}%`, minWidth: 0 }}>{metaEl}</div>
          )}
          <div style={{ flex: 1, minWidth: 0 }}>{title}</div>
        </div>
      )
    }
    if (mode === 'fullWidth') {
      return (
        <div>
          {metaEl && <div>{metaEl}</div>}
          <div>{title}</div>
        </div>
      )
    }
    if (mode === 'dateContentLocation') {
      return (
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '8px' }}>
          {title}
          {metaEl}
        </div>
      )
    }
    return (
      <div
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px' }}
      >
        {title}
        {metaEl}
      </div>
    )
  }
  function renderSection(section: TSection) {
    const label = section.displayName || SECTION_LABELS[section.sectionType] || 'Section'
    if (section.hidden) return null
    const entries = section.entries.filter((e) => !e.hidden && e.data !== null)
    if (!entries.length && !showPlaceholder) return null

    const cfg = sectionHeadings[section.id] || {}
    const style = cfg.style || heading.style
    const showTitle = cfg.showTitle !== false

    return (
      <div key={section.id} style={{ marginBottom: `${Number(spacing.spacingFactor) * 2}px` }}>
        {showTitle && (
          <div
            style={{
              ...headingCss(
                style,
                colors.accent,
                colors.text,
                customization.applyAccentColor.headings !== false
              ),
              marginBottom: `${Number(spacing.headingGap ?? 3) * 2}px`,
            }}
          >
            {heading.icons !== 'none' &&
              (() => {
                const Icon = SECTION_ICONS[section.sectionType]
                if (!Icon) return null
                const c = customization.applyAccentColor.headings !== false ? colors.accent : colors.text
                return (
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginRight: '6px',
                      verticalAlign: '-0.16em',
                      ...(heading.icons === 'filled'
                        ? { background: c, color: '#ffffff', borderRadius: '4px', padding: '0.14em' }
                        : { color: c }),
                    }}
                  >
                    <Icon style={{ width: '1em', height: '1em' }} />
                  </span>
                )
              })()}
            <span
              className={heading.capitalization === 'uppercase' ? 'uppercase' : 'capitalize'}
              data-pb-head
              style={{ fontWeight: 600, fontSize: '1.05em' }}
            >
              {label}
            </span>
          </div>
        )}
        {section.sectionType === 'profile' && (
          <div
            style={{ lineHeight: lh }}
            dangerouslySetInnerHTML={{
              __html:
                (
                  entries.find((e) => e.data.type === 'profile')?.data as
                    Extract<TEntry['data'], { type: 'profile' }> | undefined
                )?.text ||
                (showPlaceholder ? 'Write a short professional summary about yourself.' : ''),
            }}
          />
        )}
        {section.sectionType === 'work' &&
          (() => {
            const jobFirst = customization.workDisplay.jobTitleBeforeEmployer
            const items = entries.flatMap((e) =>
              e.data.type === 'work' ? [{ id: e.id, work: e.data }] : []
            )
            const grouped: { id: string; work: WorkEntry; roles: WorkEntry[] }[] = []
            items.forEach((it) => {
              const employer = (it.work.employer || '').trim().toLowerCase()
              const last = grouped[grouped.length - 1]
              if (
                customization.workDisplay.groupPromotions &&
                employer &&
                last &&
                last.work.employer.trim().toLowerCase() === employer
              ) {
                last.roles.push(it.work)
              } else {
                grouped.push({ id: it.id, work: it.work, roles: [] })
              }
            })
            const titleOf = (w: WorkEntry) => {
              const primary = jobFirst ? w.jobTitle : w.employer
              const secondary = jobFirst ? w.employer : w.jobTitle
              return (
                <span>
                  <span style={{ fontWeight: 600 }}>{primary}</span>
                  {primary && secondary && (
                    <span style={{ fontWeight: 400, color: colors.secondary }}>
                      {', '}
                      {jobFirst
                        ? linked(
                            secondary,
                            w.employerLink,
                            customization,
                            colors.accent,
                            colors.text
                          )
                        : secondary}
                    </span>
                  )}
                </span>
              )
            }
            const dateColor = customization.applyAccentColor.dates ? colors.accent : colors.text
            return grouped.map((g) => (
              <div
                key={g.id}
                data-pb-item
                style={{ marginBottom: `${entryGapPx}px`, lineHeight: lh }}
              >
                {entryHead(
                  titleOf(g.work),
                  entryMeta(
                    formatDateRange(
                      g.work.startDate,
                      g.work.endDate,
                      customization.regional.dateDisplay
                    ),
                    g.work.location || ''
                  )
                )}
                {hasHtml(g.work.description) && (
                  <div
                    className={`resume-prose ${listMarker === 'dash' ? 'resume-list-dash' : ''}`}
                    style={{ marginTop: '2px' }}
                    dangerouslySetInnerHTML={{ __html: g.work.description }}
                  />
                )}
                {g.roles.map((r, i) => (
                  <div
                    key={`${g.id}-role-${i}`}
                    style={{
                      marginTop: '3px',
                      paddingLeft: '10px',
                      borderLeft: `1px solid ${dim(colors.text)}`,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'baseline',
                        gap: '8px',
                      }}
                    >
                      <span style={{ fontWeight: 500 }}>{r.jobTitle}</span>
                      <span style={{ fontSize: '0.85em', color: dateColor, whiteSpace: 'nowrap' }}>
                        {formatDateRange(
                          r.startDate,
                          r.endDate,
                          customization.regional.dateDisplay
                        )}
                      </span>
                    </div>
                    {hasHtml(r.description) && (
                      <div
                        className={`resume-prose ${listMarker === 'dash' ? 'resume-list-dash' : ''}`}
                        dangerouslySetInnerHTML={{ __html: r.description }}
                      />
                    )}
                  </div>
                ))}
              </div>
            ))
          })()}
        {section.sectionType === 'education' &&
          entries.map((e) => {
            if (e.data.type !== 'education') return null
            const ed = e.data
            return (
              <div
                key={e.id}
                data-pb-item
                style={{ marginBottom: `${entryGapPx}px`, lineHeight: lh }}
              >
                {entryHead(
                  <span style={{ fontWeight: 500 }}>
                    {customization.educationDisplay.degreeBeforeSchool
                      ? ed.degree
                      : linked(ed.school, ed.schoolLink, customization, colors.accent, colors.text)}
                    {ed.school && ed.degree && (
                      <span style={{ color: colors.secondary }}>
                        {' - '}
                        {customization.educationDisplay.degreeBeforeSchool
                          ? linked(
                              ed.school,
                              ed.schoolLink,
                              customization,
                              colors.accent,
                              colors.text
                            )
                          : ed.degree}
                      </span>
                    )}
                  </span>,
                  entryMeta(
                    formatDateRange(ed.startDate, ed.endDate, customization.regional.dateDisplay),
                    ed.location || ''
                  )
                )}
                {hasHtml(ed.description) && (
                  <div
                    className={`resume-prose ${listMarker === 'dash' ? 'resume-list-dash' : ''}`}
                    style={{ marginTop: '4px' }}
                    dangerouslySetInnerHTML={{ __html: ed.description }}
                  />
                )}
              </div>
            )
          })}
        {section.sectionType === 'skill' && (
          <DisplayList
            display={customization.skill}
            accent={colors.accent}
            text={colors.text}
            secondary={colors.secondary}
            lh={lh}
            listMarker={listMarker}
            items={entries.flatMap((e) =>
              e.data.type !== 'skill'
                ? []
                : [
                    {
                      key: e.id,
                      name: linked(e.data.skill, '', customization, colors.accent, colors.text),
                      infoHtml: e.data.infoHtml,
                    },
                  ]
            )}
          />
        )}
        {section.sectionType === 'language' && (
          <DisplayList
            display={customization.language}
            accent={colors.accent}
            text={colors.text}
            secondary={colors.secondary}
            lh={lh}
            listMarker={listMarker}
            items={entries.flatMap((e) =>
              e.data.type !== 'language'
                ? []
                : [
                    {
                      key: e.id,
                      name: e.data.language,
                      infoHtml: esc(e.data.level),
                    },
                  ]
            )}
          />
        )}
        {section.sectionType === 'interest' && (
          <DisplayList
            display={customization.interest}
            accent={colors.accent}
            text={colors.text}
            secondary={colors.secondary}
            lh={lh}
            listMarker={listMarker}
            items={entries.flatMap((e) =>
              e.data.type !== 'interest'
                ? []
                : [
                    {
                      key: e.id,
                      name: linked(
                        e.data.interest,
                        e.data.interestLink,
                        customization,
                        colors.accent,
                        colors.text
                      ),
                      level: '',
                      infoHtml: e.data.infoHtml,
                    },
                  ]
            )}
          />
        )}
        {section.sectionType === 'project' &&
          entries.map((e) => {
            if (e.data.type !== 'project') return null
            const p = e.data
            return (
              <div
                key={e.id}
                data-pb-item
                style={{ marginBottom: `${entryGapPx}px`, lineHeight: lh }}
              >
                {entryHead(
                  <span>
                    <span style={{ fontWeight: 500 }}>
                      {linked(
                        p.projectTitle,
                        p.projectTitleLink,
                        customization,
                        colors.accent,
                        colors.text
                      )}
                    </span>
                    {p.subTitle && (
                      <span style={{ fontSize: '0.85em', color: colors.secondary }}>
                        {' - '}
                        {p.subTitle}
                      </span>
                    )}
                  </span>,
                  formatDateRange(p.startDate, p.endDate, customization.regional.dateDisplay)
                )}
                {hasHtml(p.description) && (
                  <div
                    className={`resume-prose ${listMarker === 'dash' ? 'resume-list-dash' : ''}`}
                    style={{ marginTop: '2px' }}
                    dangerouslySetInnerHTML={{ __html: p.description }}
                  />
                )}
              </div>
            )
          })}
        {(section.sectionType === 'certificate' ||
          section.sectionType === 'award' ||
          section.sectionType === 'publication' ||
          section.sectionType === 'organisation' ||
          section.sectionType === 'course') &&
          entries.map((e) => {
            if (
              e.data.type === 'certificate' ||
              e.data.type === 'publication' ||
              e.data.type === 'organisation' ||
              e.data.type === 'course' ||
              e.data.type === 'award'
            ) {
              const c = e.data
              return (
                <div
                  key={e.id}
                  data-pb-item
                  style={{ marginBottom: `${entryGapPx - 2}px`, lineHeight: lh }}
                >
                  <span style={{ fontWeight: 500 }}>
                    {linked(c.title, c.link, customization, colors.accent, colors.text)}
                  </span>
                  {c.issuer && <span style={{ color: colors.secondary }}> - {c.issuer}</span>}
                  {c.date && (
                    <span
                      style={{
                        float: 'right',
                        fontSize: '0.85em',
                        color: customization.applyAccentColor.dates ? colors.accent : colors.text,
                      }}
                    >
                      {c.date}
                    </span>
                  )}
                </div>
              )
            }
            return null
          })}
        {section.sectionType === 'custom' &&
          entries.map((e) => {
            if (e.data.type !== 'custom') return null
            const c = e.data
            return (
              <div
                key={e.id}
                data-pb-item
                style={{ marginBottom: `${entryGapPx}px`, lineHeight: lh }}
              >
                {entryHead(
                  <span>
                    <span style={{ fontWeight: 500 }}>{c.title}</span>
                    {c.subTitle && <span style={{ color: colors.secondary }}> - {c.subTitle}</span>}
                  </span>,
                  ''
                )}
                {hasHtml(c.description) && (
                  <div
                    className={`resume-prose ${listMarker === 'dash' ? 'resume-list-dash' : ''}`}
                    style={{ marginTop: '2px' }}
                    dangerouslySetInnerHTML={{ __html: c.description }}
                  />
                )}
              </div>
            )
          })}
      </div>
    )
  }

  const photoPosition = customization.photoPosition || {
    show: true,
    grayscale: false,
    position: 'right',
    size: 'm',
    shape: 'circle',
  }
  const sizeKey = (['xs', 's', 'm', 'l', 'xl'] as const).includes(photoPosition.size as never)
    ? photoPosition.size
    : 'm'
  const shapeRadius =
    photoPosition.shape === 'circle'
      ? '9999px'
      : photoPosition.shape === 'rounded-lg'
        ? '16px'
        : photoPosition.shape === 'rounded-md'
          ? '12px'
          : photoPosition.shape === 'rounded-sm'
            ? '8px'
            : '0'
  const photoEl = photoPosition.show && personalDetails.photo.imageId && (
    <img
      src={personalDetails.photo.imageId}
      alt="profile"
      style={{
        filter: photoPosition.grayscale ? 'grayscale(1)' : undefined,
        width: SIZE_PX[sizeKey],
        height: SIZE_PX[sizeKey],
        borderRadius: shapeRadius,
        objectFit: 'cover',
        flexShrink: 0,
      }}
    />
  )

  const hasPhoto = Boolean(photoPosition.show && personalDetails.photo.imageId)
  const photoTop = photoPosition.position === 'top' && !isTwoCol
  const photoSide = isTwoCol
    ? photoPosition.position === 'left'
      ? 'left'
      : 'right'
    : photoPosition.position
  const centered = header.alignText === 'center' || photoTop
  const sameLineCentered = centered && header.jobTitlePosition === 'sameLine'
  const detailsBlock = detailChips.length > 0 && (
    <div
      style={{
        display: header.detailsArrangement === 'grid' ? 'grid' : 'flex',
        flexDirection: header.detailsArrangement === 'column' ? 'column' : 'row',
        flexWrap: header.detailsArrangement === 'wrap' ? 'wrap' : 'nowrap',
        gridTemplateColumns:
          header.detailsArrangement === 'grid' ? 'repeat(2, minmax(0, 1fr))' : undefined,
        gap: `${detailsGap.y}px ${header.detailsSeparator === 'icon' ? detailsGap.x : 0}px`,
        fontSize: `${customization.spacing.detailsFontSizePt || 12}px`,
        justifyContent: centered && header.detailsArrangement !== 'grid' ? 'center' : undefined,
        textAlign: centered ? 'center' : undefined,
      }}
    >
      {detailChips.map((chip, i) => {
        const IconCmp = CONTACT_ICONS[chip.key]
        const iconSize = `${(customization.spacing.detailsIconSizePt || 10) / 12}em`
        const icon = header.detailsSeparator === 'icon' && IconCmp && (
          <span
            style={{
              display: 'inline-flex',
              marginRight: '4px',
              verticalAlign: 'middle',
              ...iconWrapCls(
                header.iconStyle,
                colors.accent,
                colors.text,
                customization.applyAccentColor.icons,
                header.iconFrame,
                header.iconFrameStyle
              ),
            }}
          >
            <IconCmp style={{ width: iconSize, height: iconSize }} />
          </span>
        )
        const separator = header.detailsSeparator !== 'icon' && i > 0 && (
          <span
            style={{
              margin: `0 ${detailsGap.x / 2}px`,
              color: colors.secondary,
            }}
          >
            {header.detailsSeparator === 'bullet' ? '•' : '|'}
          </span>
        )
        const link = detailLinks[chip.key] || ''
        const content = link ? (
          <a
            href={link}
            target="_blank"
            rel="noreferrer"
            style={{ color: colors.text, textDecoration: 'none' }}
          >
            {chip.text}
          </a>
        ) : (
          <>{chip.text}</>
        )
        return (
          <span key={i}>
            {separator}
            {icon}
            {content}
          </span>
        )
      })}
    </div>
  )

  const headerContent = (
    <div
      style={{
        display: 'flex',
        flexDirection: photoTop ? 'column' : 'row',
        alignItems: photoTop ? 'center' : hasPhoto ? 'center' : 'flex-start',
        justifyContent: 'space-between',
        gap: '16px',
        marginBottom:
          header.position === 'top' ? `${customization.spacing.headerDetailsGap ?? 16}px` : '0',
      }}
    >
      {(photoSide === 'left' || photoTop) && photoEl}
      <div
        style={{
          flex: 1,
          textAlign: centered ? 'center' : 'left',
          width: photoTop ? '100%' : undefined,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: header.jobTitlePosition === 'sameLine' ? 'row' : 'column',
            alignItems: centered ? 'center' : 'baseline',
            justifyContent: sameLineCentered ? 'center' : undefined,
            columnGap: `${customization.spacing.headerTitleGap ?? 12}px`,
          }}
        >
          <h1
            style={{
              fontWeight: header.nameStyle === 'regular' ? 400 : 700,
              fontSize: `${customization.spacing.nameFontSizePt || 24}px`,
              lineHeight: 1.2,
              color: customization.applyAccentColor.name ? colors.accent : colors.text,
              margin: 0,
            }}
          >
            {personalDetails.fullName || (showPlaceholder ? 'Your Name' : '')}
          </h1>
          {personalDetails.jobTitle && (
            <p
              style={{
                fontStyle: header.jobTitleStyle === 'italic' ? 'italic' : 'normal',
                fontSize: `${customization.spacing.jobTitleFontSizePt || 18}px`,
                color: customization.applyAccentColor.jobTitle ? colors.accent : colors.text,
                margin: 0,
              }}
            >
              {personalDetails.jobTitle}
            </p>
          )}
        </div>
        {hasPhoto && !isTwoCol && detailsBlock && (
          <div style={{ marginTop: `${customization.spacing.headerDetailsGap ?? 16}px` }}>
            {detailsBlock}
          </div>
        )}
      </div>
      {photoSide === 'right' && photoEl}
    </div>
  )

  const orderTwo = layout.sectionOrder?.two
  const leftIds = orderTwo?.leftSectionsSorted ?? []
  const rightIds = orderTwo?.rightSectionsSorted ?? []
  const assigned = leftIds.length > 0 || rightIds.length > 0
  const splitLeft = isTwoCol
    ? assigned
      ? ordered.filter((s) => leftIds.includes(s.id))
      : ordered.slice(0, Math.ceil(ordered.length / 2))
    : []
  const splitRight = isTwoCol
    ? assigned
      ? ordered.filter((s) => rightIds.includes(s.id))
      : ordered.slice(Math.ceil(ordered.length / 2))
    : []
  if (assigned) {
    const unplaced = ordered.filter((s) => !leftIds.includes(s.id) && !rightIds.includes(s.id))
    ;(splitLeft.length <= splitRight.length ? splitLeft : splitRight).push(...unplaced)
  }
  const leftWidth = Math.min(Math.max(layout.two.leftWidth || 50, 40), 60)
  const divider = Boolean(layout.two?.divider)
  const borderCfg = customization.border || DEFAULT_CUSTOMIZATION.border
  const linePx = borderCfg.width?.line === 's' ? 1 : borderCfg.width?.line === 'l' ? 3 : 2
  const frameLine =
    borderCfg.selectedStyle === 'line' ? `${linePx}px solid ${colors.accent}` : undefined
  const frameFill =
    borderCfg.selectedStyle === 'filled'
      ? `color-mix(in srgb, ${colors.accent} 12%, ${colors.bg})`
      : undefined

  const content = isTwoCol ? (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: `${leftWidth}fr ${100 - leftWidth}fr`,
        gap: divider ? 0 : '24px',
      }}
    >
      <div data-pb-col style={{ minWidth: 0, paddingRight: divider ? '20px' : undefined }}>
        {headerContent}
        {detailsBlock && (
          <div
            style={{
              marginTop: hasPhoto
                ? `${customization.spacing.headerDetailsGap ?? 16}px`
                : undefined,
            }}
          >
            {detailsBlock}
          </div>
        )}
        <div style={{ marginTop: '12px' }}>{splitLeft.map(renderSection)}</div>
      </div>
      <div
        data-pb-col
        style={{
          minWidth: 0,
          paddingLeft: divider ? '20px' : undefined,
          borderLeft: divider ? `1px solid ${dim(colors.text)}` : undefined,
        }}
      >
        {splitRight.map(renderSection)}
      </div>
    </div>
  ) : (
    <div>
      {headerContent}
      {!hasPhoto && detailsBlock}
      <div style={{ marginTop: '12px' }}>{ordered.map(renderSection)}</div>
    </div>
  )

  const body = (
    <div
      className="mx-auto w-full bg-white"
      style={{
        fontFamily,
        fontSize: `${10 + fs}px`,
        lineHeight: lh,
        color: colors.text,
        padding: `${14 + Number(spacing.marginVertical) * 3}px ${16 + Number(spacing.marginHorizontal) * 3}px`,
        width: `${page.width}px`,
        border: frameLine,
        background: frameFill,
      }}
    >
      {borderCfg.selectedStyle === 'filled' ? (
        <div
          style={{
            background: colors.bg,
            padding: '12px',
            border: `1px solid color-mix(in srgb, ${colors.accent} 30%, transparent)`,
          }}
        >
          {content}
        </div>
      ) : (
        content
      )}
    </div>
  )
  return (
    <Paginated width={page.width} height={page.height} fit={fit}>
      {body}
    </Paginated>
  )
}
