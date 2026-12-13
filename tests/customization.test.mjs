import assert from 'node:assert/strict'
import { test } from 'node:test'
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dependency = createRequire(import.meta.url)
const cache = new Map()

function load(file) {
  const filename = ['', '.ts', '.tsx']
    .map((ext) => file + ext)
    .find((candidate) => fs.existsSync(candidate) && fs.statSync(candidate).isFile())
  if (!filename) throw new Error(`Missing module: ${file}`)
  if (cache.has(filename)) return cache.get(filename).exports
  const mod = { exports: {} }
  cache.set(filename, mod)
  const localRequire = (specifier) => {
    if (specifier === '@/components/common/paginated')
      return { Paginated: ({ children }) => children }
    if (specifier.startsWith('@/')) return load(path.join(root, specifier.slice(2)))
    if (specifier.startsWith('.')) return load(path.resolve(path.dirname(filename), specifier))
    return dependency(specifier)
  }
  const { outputText } = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      jsx: ts.JsxEmit.ReactJSX,
      target: ts.ScriptTarget.ES2022,
    },
    fileName: filename,
  })
  new Function('require', 'module', 'exports', outputText)(localRequire, mod, mod.exports)
  return mod.exports
}

const { normalizeCustomization, withAccent, customizationColors, sameCustomization } = load(
  path.join(root, 'features/resume/customization')
)
const { DEFAULT_CUSTOMIZATION, EMPTY_PERSONAL_DETAILS } = load(
  path.join(root, 'features/resume/defaults')
)
const { headerIconStyle } = load(path.join(root, 'features/resume/header-icon-style'))
const { ResumeRenderer } = load(path.join(root, 'features/resume/components/resume-renderer'))
const { LetterRenderer } = load(path.join(root, 'components/cover-letter/letter-renderer'))

function resume(customization, sections = [], personal = {}) {
  return renderToStaticMarkup(
    React.createElement(ResumeRenderer, {
      customization,
      sections,
      personalDetails: {
        ...EMPTY_PERSONAL_DETAILS,
        fullName: 'Ada',
        jobTitle: 'Engineer',
        ...personal,
      },
    })
  )
}

test('older partial designs retain saved values and receive nested defaults without mutation', () => {
  const saved = {
    layout: { two: { leftWidth: 55 }, sectionOrder: { two: { leftSectionsSorted: ['work'] } } },
    colors: { basic: { multi: { backgroundColor: '#123456' } } },
    skill: { grid: { columns: 3 } },
    applyAccentColor: { icons: false },
  }
  const snapshot = JSON.stringify(saved)
  const c = normalizeCustomization(saved)
  assert.equal(c.layout.two.leftWidth, 55)
  assert.equal(c.layout.two.divider, false)
  assert.deepEqual(c.layout.sectionOrder.two.leftSectionsSorted, ['work'])
  assert.deepEqual(c.layout.sectionOrder.two.rightSectionsSorted, [])
  assert.equal(c.skill.grid.columns, 3)
  assert.equal(c.skill.grid.splitCommasIntoBullets, false)
  assert.equal(c.colors.basic.multi.backgroundColor, '#123456')
  assert.equal(c.colors.basic.multi.textColor, DEFAULT_CUSTOMIZATION.colors.basic.multi.textColor)
  assert.equal(c.applyAccentColor.icons, false)
  assert.equal(JSON.stringify(saved), snapshot)
  assert.deepEqual(normalizeCustomization(c), c)
})

test('database key ordering does not cause repeated migrations or false draft recovery', () => {
  assert.equal(
    sameCustomization(
      { font: { selected: 'sans', fontFamily: 'Inter' } },
      { font: { fontFamily: 'Inter', selected: 'sans' } }
    ),
    true
  )
  assert.equal(sameCustomization({ order: ['work', 'skill'] }, { order: ['skill', 'work'] }), false)
  assert.equal(sameCustomization({ icons: false }, { icons: true }), false)
  assert.equal(sameCustomization({ icons: false }, {}), false)
})

test('section icon colors follow the icons toggle independently of the heading color', () => {
  const section = {
    id: 'skill',
    order: 0,
    sectionType: 'skill',
    displayName: 'Skills',
    entries: [{ id: 's1', data: { type: 'skill', skill: 'React', infoHtml: '' } }],
  }
  const html = resume(
    {
      heading: { icons: 'filled' },
      colors: { basic: { single: '#123456' } },
      applyAccentColor: { icons: true, headings: false },
    },
    [section]
  )
  assert.match(html, /background:#123456;color:#ffffff;border-radius:4px/)
  assert.match(html, /color:#000000;border-bottom/)
})

test('saved nondefault icon choices beat old template frames while untouched template frames survive', () => {
  for (const style of ['filled-circle', 'soft-badge', 'neutral-gray', 'primary-accent']) {
    const saved = { header: { iconStyle: style, iconFrame: 'rounded', iconFrameStyle: 'outline' } }
    const c = normalizeCustomization(saved)
    assert.equal(c.header.iconFrame, 'none')
    assert.equal(
      c.header.iconStyle,
      ['neutral-gray', 'primary-accent'].includes(style) ? 'outline' : style
    )
    assert.equal(headerIconStyle(saved.header, '#123456', '#000000', false).border, undefined)
    assert.equal(saved.header.iconFrame, 'rounded')
  }
  const untouched = normalizeCustomization({
    header: { iconStyle: 'outline', iconFrame: 'rounded', iconFrameStyle: 'outline' },
  })
  assert.equal(untouched.header.iconFrame, 'rounded')
  assert.equal(
    headerIconStyle(untouched.header, '#123456', '#000000', true).border,
    '1px solid #123456'
  )
  assert.equal(
    headerIconStyle({ iconStyle: 'primary-accent' }, '#123456', '#000000', false).color,
    '#000000'
  )
})

test('every icon variant and older color variants follow the icon accent toggle', () => {
  for (const style of [
    'outline',
    'filled-circle',
    'soft-badge',
    'neutral-gray',
    'primary-accent',
  ]) {
    const c = normalizeCustomization({ header: { iconStyle: style } })
    assert.equal(
      JSON.stringify(headerIconStyle(c.header, '#123456', '#000000', false)).includes('#123456'),
      false
    )
    assert.equal(
      JSON.stringify(headerIconStyle(c.header, '#123456', '#000000', true)).includes('#123456'),
      true
    )
  }
})

test('header links never show link icons while entry links keep their icon setting', () => {
  for (const iconType of ['external', 'link']) {
    const c = normalizeCustomization({ links: { icon: true, iconType } })
    const headerUrl = 'https://header.example.com'
    const entryUrl = 'https://entry.example.com'
    const html = resume(
      c,
      [
        {
          id: 'cert',
          order: 0,
          sectionType: 'certificate',
          displayName: 'Certificates',
          entries: [
            {
              id: 'c1',
              data: {
                type: 'certificate',
                title: 'Certified',
                link: entryUrl,
                issuer: 'School',
                location: '',
                date: '',
              },
            },
          ],
        },
      ],
      { website: 'Portfolio', websiteLink: headerUrl }
    )
    const headerAnchor = html.match(/<a href="https:\/\/header.example.com"[^>]*>(.*?)<\/a>/)[1]
    const entryAnchor = html.match(/<a href="https:\/\/entry.example.com"[^>]*>(.*?)<\/a>/)[1]
    assert.doesNotMatch(headerAnchor, /<svg/)
    assert.match(entryAnchor, /<svg/)
    const letter = renderToStaticMarkup(
      React.createElement(LetterRenderer, {
        form: { senderName: 'Ada', senderWebsite: 'Portfolio', senderWebsiteLink: headerUrl },
        design: { customization: c },
      })
    )
    const letterAnchor = letter.match(/<a href="https:\/\/header.example.com"[^>]*>(.*?)<\/a>/)[1]
    assert.doesNotMatch(letterAnchor, /<svg/)
  }
})

test('accent changes preserve template text, background, secondary colors and mode', () => {
  const c = normalizeCustomization({
    colors: {
      mode: 'advanced',
      basic: { secondary: '#654321' },
      advanced: {
        selected: 'multi',
        multi: { light: { textColor: '#eeeeee', backgroundColor: '#111111' } },
      },
    },
  })
  const changed = withAccent(c.colors, '#abcdef')
  assert.equal(changed.mode, 'advanced')
  assert.equal(changed.basic.secondary, '#654321')
  assert.deepEqual(customizationColors({ ...c, colors: changed }), {
    accent: '#abcdef',
    text: '#eeeeee',
    bg: '#111111',
    secondary: '#654321',
  })
})

test('background, stacked title gap, photo-independent alignment and header links render for existing resumes', () => {
  const c = normalizeCustomization({
    colors: { basic: { selected: 'multi', multi: { backgroundColor: '#123456' } } },
    header: { alignText: 'start', jobTitlePosition: 'below' },
    photoPosition: { position: 'top' },
    spacing: { headerTitleGap: 7 },
    links: { underline: true, useAccent: true, icon: true },
  })
  const html = resume(c, [], {
    photo: { imageId: 'data:image/png;base64,AA' },
    website: 'Portfolio',
    websiteLink: 'https://example.com',
  })
  assert.match(html, /background:#123456/)
  assert.match(html, /flex:1;text-align:left;width:100%/)
  assert.match(html, /flex-direction:column;[^"\n]*gap:7px/)
  assert.match(html, /href="https:\/\/example.com"[^>]*text-decoration:underline/)
  assert.doesNotMatch(html, /lucide-external-link/)
})

test('filled page thickness reads the saved filled width', () => {
  for (const [width, padding] of [
    ['s', 6],
    ['m', 12],
    ['l', 18],
  ]) {
    assert.match(
      resume({ border: { selectedStyle: 'filled', width: { filled: width } } }),
      new RegExp(`padding:${padding}px;width:794px`)
    )
  }
})

test('header detail spacing applies without photos and ignores legacy header position', () => {
  const c = {
    header: { position: 'left' },
    spacing: { headerDetailsGap: 7 },
    photoPosition: { show: false },
  }
  assert.match(resume(c), /gap:16px;margin-bottom:7px/)
  const letter = renderToStaticMarkup(
    React.createElement(LetterRenderer, {
      form: { senderName: 'Ada', senderWebsite: 'Portfolio' },
      design: { customization: c },
    })
  )
  assert.match(letter, /gap:16px;margin-bottom:7px/)
})

test('certificate layout and comma splitting use saved section settings', () => {
  const sections = [
    {
      id: 'cert',
      order: 0,
      sectionType: 'certificate',
      displayName: 'Certificates',
      entries: [
        {
          id: 'c1',
          data: {
            type: 'certificate',
            title: 'Certified',
            link: '',
            issuer: 'School',
            location: 'Remote',
            date: '2020',
          },
        },
      ],
    },
    {
      id: 'skill',
      order: 1,
      sectionType: 'skill',
      displayName: 'Skills',
      entries: [
        {
          id: 's1',
          data: {
            type: 'skill',
            skill: 'Frontend',
            infoHtml: '<p>React &amp; JSX, TypeScript</p>',
          },
        },
      ],
    },
  ]
  const html = resume(
    {
      certificate: { selected: 'grid', grid: { columns: 3 } },
      skill: { selected: 'grid', grid: { splitCommasIntoBullets: true } },
    },
    sections
  )
  assert.match(html, /grid-template-columns:repeat\(3, minmax\(0, 1fr\)\)/)
  assert.match(html, /School - Remote/)
  assert.match(html, /2020/)
  assert.match(html, /<li>React &amp; JSX<\/li><li>TypeScript<\/li>/)
})

test('cover letters honor the same header style, alignment, gap and link settings', () => {
  const html = renderToStaticMarkup(
    React.createElement(LetterRenderer, {
      form: {
        senderName: 'Ada',
        senderJobTitle: 'Engineer',
        senderWebsite: 'Portfolio',
        senderWebsiteLink: 'https://example.com',
        senderPhotoImageId: 'data:image/png;base64,AA',
      },
      design: {
        customization: {
          header: {
            alignText: 'start',
            iconStyle: 'primary-accent',
            iconFrame: 'rounded',
            iconFrameStyle: 'outline',
          },
          photoPosition: { position: 'top' },
          spacing: { headerTitleGap: 7 },
          links: { underline: true, useAccent: true, icon: true },
        },
      },
    })
  )
  assert.match(html, /flex:1;text-align:left;width:100%/)
  assert.match(html, /flex-direction:column;[^"\n]*gap:7px/)
  assert.match(html, /href="https:\/\/example.com"[^>]*text-decoration:underline/)
  assert.doesNotMatch(html, /border:1px solid/)
})

test('recovering an existing resume draft normalizes it and preserves its other choices', () => {
  const storage = new Map()
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
      removeItem: (key) => storage.delete(key),
    },
  })
  const { useResumeStyleStore } = load(path.join(root, 'stores/use-resume-style-store'))
  const saved = normalizeCustomization({
    spacing: { fontSize: '5' },
    photoPosition: { show: false },
  })
  saved.header.iconStyle = 'soft-badge'
  saved.header.iconFrame = 'square'
  useResumeStyleStore.getState().hydrate('existing-resume', saved)
  const draft = useResumeStyleStore.getState()
  assert.equal(draft.resumeId, 'existing-resume')
  assert.equal(draft.customization.header.iconFrame, 'none')
  assert.equal(draft.customization.spacing.fontSize, '5')
  assert.equal(draft.customization.photoPosition.show, false)
  assert.equal(saved.header.iconFrame, 'square')
  useResumeStyleStore.getState().clear()
  assert.equal(useResumeStyleStore.getState().resumeId, null)
})

test('grouped promotions honor the saved date position for every role', () => {
  const date = { year: '2020', month: '4', hide: false, onlyYear: false, ongoing: false }
  const work = (jobTitle) => ({
    type: 'work',
    employer: 'Company',
    employerLink: '',
    jobTitle,
    location: 'Remote',
    description: '',
    startDate: date,
    endDate: date,
  })
  const html = resume(
    {
      workDisplay: { groupPromotions: true },
      entryLayout: { displayMode: 'dateLocationLeft', metaWidth: 29, metaGap: 17 },
    },
    [
      {
        id: 'work',
        order: 0,
        sectionType: 'work',
        displayName: 'Work',
        entries: [
          { id: 'w1', data: work('Senior') },
          { id: 'w2', data: work('Junior') },
        ],
      },
    ]
  )
  assert.equal((html.match(/flex:0 0 29%/g) || []).length, 2)
  assert.equal((html.match(/gap:17px/g) || []).length, 2)
})

test('all catalog templates still render after compatibility normalization', () => {
  const catalog = load(path.join(root, 'features/resume/templates'))
  const templates = Object.values(catalog).find(
    (value) => Array.isArray(value) && value[0]?.customization && value[0]?.sections
  )
  assert.ok(templates?.length)
  for (const template of templates) {
    const sections = template.sections.map((s, i) => ({
      ...s,
      id: `section-${i}`,
      order: i,
      entries: s.entries.map((data, j) => ({ id: `entry-${i}-${j}`, data })),
    }))
    assert.ok(
      resume(template.customization, sections, template.personalDetails).includes(
        template.personalDetails.fullName
      )
    )
  }
})
