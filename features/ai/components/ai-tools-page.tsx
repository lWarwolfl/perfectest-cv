'use client'

import { useState } from 'react'
import {
  AlertTriangle,
  Bot,
  Check,
  ClipboardList,
  Copy,
  FileText,
  Languages,
  PenLine,
  Settings,
  SpellCheck,
  Sparkles,
  Target,
  type LucideIcon,
} from 'lucide-react'
import { toast } from 'sonner'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Field, FieldLabel } from '@/components/ui/field'
import { Separator } from '@/components/ui/separator'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { ConfirmDialog } from '@/components/common/confirm-dialog'
import { EmptyState } from '@/components/common/empty-state'
import { PageHeader } from '@/components/common/page-header'
import {
  useAiSettings,
  useAiTransform,
  useGrammarCheck,
  useTranslateResume,
} from '@/features/ai/ai.hooks'
import type { GrammarIssue } from '@/features/ai/grammar'
import { useListResumes } from '@/features/resume/hooks/resume.hooks'
import { getResumeTextAction } from '@/server/ai/ai.actions'
import { cn, getErrorMessage } from '@/lib/utils'

const LANGUAGES = [
  'English',
  'German',
  'French',
  'Spanish',
  'Dutch',
  'Turkish',
  'Chinese',
]

const FEATURES: {
  id: 'ats-match' | 'translate' | 'improve' | 'cover-letter' | 'summary' | 'grammar' | 'bullet'
  icon: typeof Target
  title: string
  description: string
  cta: string
  badge?: string
  needsJob?: boolean
  needsLanguage?: boolean
}[] = [
  {
    id: 'ats-match',
    icon: Target,
    title: 'ATS Match Report',
    description:
      'Score your resume against a job description: missing keywords and concrete rewrite suggestions to beat the ATS filters.',
    cta: 'Analyze now',
    needsJob: true,
  },
  {
    id: 'translate',
    icon: Languages,
    title: 'Translate resume',
    description: 'Create a translated copy of your resume as a new resume in the language of your choice.',
    cta: 'Translate into new resume',
    needsLanguage: true,
  },
  {
    id: 'improve',
    icon: PenLine,
    title: 'Improve writing',
    description: 'Strengthen your resume with clearer, more concise and impactful writing.',
    cta: 'Improve now',
    badge: 'New',
  },
  {
    id: 'cover-letter',
    icon: FileText,
    title: 'Draft cover letter',
    description: 'A tailored cover letter draft based on your resume and a target job description.',
    cta: 'Draft now',
    badge: 'New',
    needsJob: true,
  },
  {
    id: 'summary',
    icon: Sparkles,
    title: 'Generate summary',
    description: 'Turn your existing resume content into a professional summary for your resume.',
    cta: 'Generate now',
    badge: 'New',
  },
  {
    id: 'grammar',
    icon: SpellCheck,
    title: 'Check spelling & grammar',
    description:
      'Find spelling, grammar and punctuation mistakes and list the fixes — nothing is rewritten.',
    cta: 'Check now',
  },
  {
    id: 'bullet',
    icon: ClipboardList,
    title: 'Bullet polisher',
    description:
      'Turn plain duty descriptions into strong achievement bullets with action verbs and metrics.',
    cta: 'Polish now',
    badge: 'ATS',
  },
]

function Callout({
  tone = 'danger',
  icon: Icon,
  title,
  description,
  action,
  children,
}: {
  tone?: 'danger' | 'success'
  icon: LucideIcon
  title: string
  description?: string
  action?: React.ReactNode
  children?: React.ReactNode
}) {
  const danger = tone === 'danger'
  return (
    <div
      className={cn(
        'flex items-start gap-3 rounded-2xl border p-4',
        danger ? 'border-destructive/30 bg-destructive/5' : 'border-primary/30 bg-primary/5'
      )}
    >
      <Icon className={cn('mt-0.5 size-4 shrink-0', danger ? 'text-destructive' : 'text-primary')} />
      <div className="min-w-0 flex-1 space-y-1">
        <p className="text-sm font-medium">{title}</p>
        {description && <p className="text-muted-foreground text-xs text-pretty">{description}</p>}
        {children}
      </div>
      {action && <div className="flex shrink-0 flex-wrap items-center gap-2">{action}</div>}
    </div>
  )
}

function ConnectionBadge() {
  const { data: settings, isLoading } = useAiSettings()
  if (isLoading) return <Skeleton className="h-7 w-40 rounded-full" />
  const ok = !!(settings?.baseUrl && settings?.apiKey && settings?.model)
  return (
    <Link href="/dashboard" aria-label="Open the AI connection settings on the dashboard">
      <Badge
        variant={ok ? 'outline' : 'destructive'}
        className={cn('h-7 gap-1.5 px-2.5', ok && 'border-primary/30 bg-primary/10 text-primary')}
      >
        {ok ? <Bot /> : <AlertTriangle />}
        {ok ? settings!.model : 'No AI connection — set it up'}
      </Badge>
    </Link>
  )
}

export default function AiFeaturesPage() {
  const { data: settings } = useAiSettings()
  const { data: resumes, isLoading } = useListResumes()
  const aiReady = !!(settings?.baseUrl && settings?.apiKey && settings?.model)
  const [resumeId, setResumeId] = useState('')
  const [resumeText, setResumeText] = useState('')
  const [language, setLanguage] = useState(LANGUAGES[0])
  const [jobDescription, setJobDescription] = useState('')
  const [result, setResult] = useState<{ feature: string; html: string } | null>(null)
  const [issues, setIssues] = useState<GrammarIssue[] | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [confirmTranslate, setConfirmTranslate] = useState(false)
  const [translateError, setTranslateError] = useState<string | null>(null)
  const [translatedResume, setTranslatedResume] = useState<{ id: string; title: string } | null>(
    null
  )
  const [error, setError] = useState<{ feature: string; message: string } | null>(null)
  const [tool, setTool] = useState<(typeof FEATURES)[number]>(FEATURES[0])
  const transform = useAiTransform()
  const grammar = useGrammarCheck()
  const translateResume = useTranslateResume()

  const missingJob = jobDescription.trim().length < 40
  const hasSource = !!resumeId || !!resumeText.trim()
  const selectedResume = resumes?.find((r) => r.id === resumeId) ?? null
  const translatedTitle = selectedResume ? `${selectedResume.title} (${language})` : `(${language})`
  const words = resumeText.split(/\s+/).filter(Boolean).length

  const running = busy === tool.id
  const showJob = !!tool.needsJob
  const showLanguage = !!tool.needsLanguage
  const canRun = aiReady && hasSource && !busy && !(showJob && missingJob)
  const blockers = [
    !aiReady && 'Connect an AI provider on the dashboard first.',
    aiReady && !hasSource && 'Choose a resume to work with.',
    aiReady &&
      hasSource &&
      showJob &&
      missingJob &&
      'Paste the target job description (a few sentences).',
    !!busy && !running && 'Another tool is still running — wait for it to finish.',
  ].filter(Boolean) as string[]

  const isAiConnectionError = (message: string) =>
    /api secret|api key|401|403|endpoint|unreachable|timed out|connection|model|5xx|failed to fetch models/i.test(
      message
    )

  const run = async (f: (typeof FEATURES)[number]) => {
    if (!aiReady) {
      toast.error('Set up your AI connection on the dashboard first')
      return
    }
    if (f.id === 'translate') {
      if (!resumeId) {
        toast.error('Select a resume to translate')
        return
      }
      setTranslateError(null)
      setTranslatedResume(null)
      setConfirmTranslate(true)
      return
    }
    let text = resumeText
    if (!text && resumeId) {
      const doc = await getResumeTextAction(resumeId)
      text = doc.text
      setResumeText(text)
    }
    if (!text.trim()) {
      toast.error('Select a resume to work with')
      return
    }
    if (f.needsJob && missingJob) {
      toast.error('Paste the target job description (at least a few sentences) first')
      return
    }
    const feature = f.id
    setBusy(feature)
    setError(null)
    try {
      if (feature === 'grammar') {
        setResult(null)
        setIssues(await grammar.mutateAsync(text))
        return
      }
      setIssues(null)
      setResult({
        feature,
        html: await transform.mutateAsync({
          feature,
          text,
          ...(f.needsJob ? { jobDescription } : {}),
        }),
      })
    } catch (e) {
      setError({ feature, message: getErrorMessage(e) })
    } finally {
      setBusy(null)
    }
  }

  const confirmTranslateRun = async () => {
    if (!resumeId) {
      toast.error('Select a resume to translate')
      return
    }
    setConfirmTranslate(false)
    setTranslateError(null)
    setTranslatedResume(null)
    setBusy('translate')
    try {
      const created = await translateResume.mutateAsync({ resumeId, language })
      setTranslatedResume(created)
    } catch (e) {
      const message = getErrorMessage(e)
      setTranslateError(message)
      toast.error(message)
    } finally {
      setBusy(null)
    }
  }

  const copy = async () => {
    if (!result) return
    await navigator.clipboard.writeText(result.html)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const resultTitle = FEATURES.find((f) => f.id === result?.feature)?.title ?? 'Result'
  const resultHint = !aiReady
    ? 'Connect an AI provider on the dashboard first.'
    : !hasSource
      ? 'Choose a resume to work with.'
      : `Run “${tool.title}” — the output appears here when the AI finishes.`

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Tools"
        description="Every tool runs against your own AI connection, using the resume you pick as its source. Choose a tool, give it the input it needs, then run it."
      >
        <ConnectionBadge />
      </PageHeader>

      {!aiReady && (
        <Callout
          icon={AlertTriangle}
          title="AI is not configured yet"
          description="Add your API address, secret and model on the dashboard — every tool stays disabled until then."
          action={
            <Button size="sm" render={<Link href="/dashboard" />}>
              <Settings className="size-3.5" /> Dashboard
            </Button>
          }
        />
      )}

      <div className="grid gap-4 lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)] lg:items-start lg:gap-6">
        <Card>
          <CardContent>
            <p className="text-muted-foreground mb-2 text-[11px] font-semibold tracking-wider uppercase">
              Tools
            </p>
            <div
              role="group"
              aria-label="AI tools"
              className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0 lg:pb-0"
            >
              {FEATURES.map((f) => {
                const active = f.id === tool.id
                return (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setTool(f)}
                    className={cn(
                      'flex w-max shrink-0 items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-colors lg:w-full',
                      active
                        ? 'border-primary/40 bg-primary/10'
                        : 'border-transparent hover:bg-muted'
                    )}
                  >
                    <span
                      className={cn(
                        'flex size-7 shrink-0 items-center justify-center rounded-lg',
                        active ? 'bg-primary/15 text-primary' : 'bg-muted text-muted-foreground'
                      )}
                    >
                      <f.icon className="size-3.5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span
                          className={cn('truncate text-sm font-medium', !active && 'text-foreground/80')}
                        >
                          {f.title}
                        </span>
                        {f.badge && (
                          <Badge variant="secondary" className="hidden text-[10px] lg:inline-flex">
                            {f.badge}
                          </Badge>
                        )}
                      </span>
                      <span className="text-muted-foreground mt-0.5 hidden text-xs text-pretty lg:line-clamp-2">
                        {f.description}
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex flex-col gap-5">
            <div className="flex items-start gap-3">
              <span className="bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-xl">
                <tool.icon className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-sm font-semibold">{tool.title}</h2>
                  {tool.badge && (
                    <Badge variant="secondary" className="text-[10px] uppercase">
                      {tool.badge}
                    </Badge>
                  )}
                </div>
                <p className="text-muted-foreground mt-1 text-sm text-pretty">{tool.description}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-muted-foreground text-[11px] font-semibold tracking-wider uppercase">
                Needs
              </span>
              <Badge variant="outline" className="text-[11px]">
                Resume
              </Badge>
              {showJob && (
                <Badge variant="outline" className="text-[11px]">
                  Job description
                </Badge>
              )}
              {showLanguage && (
                <Badge variant="outline" className="text-[11px]">
                  Target language
                </Badge>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field className={cn(!showLanguage && 'sm:col-span-2')}>
                <FieldLabel htmlFor="ai-resume">Resume</FieldLabel>
                <Select
                  value={resumeId || null}
                  onValueChange={(v) => {
                    setResumeId(String(v ?? ''))
                    setResumeText('')
                    setResult(null)
                    setIssues(null)
                    setTranslateError(null)
                    setTranslatedResume(null)
                    setError(null)
                  }}
                  disabled={isLoading || !aiReady}
                >
                  <SelectTrigger id="ai-resume" aria-label="Resume" className="w-full">
                    <SelectValue placeholder="Choose a resume..." />
                  </SelectTrigger>
                  <SelectContent>
                    {(resumes ?? []).map((r) => (
                      <SelectItem key={r.id} value={r.id}>
                        {r.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              {showLanguage && (
                <Field>
                  <FieldLabel htmlFor="ai-language">Target language</FieldLabel>
                  <Select value={language} onValueChange={(v) => setLanguage(v ?? '')} disabled={!aiReady}>
                    <SelectTrigger id="ai-language" aria-label="Target language" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {LANGUAGES.map((l) => (
                        <SelectItem key={l} value={l}>
                          {l}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
              )}
            </div>

            {showJob && (
              <Field>
                <FieldLabel htmlFor="ai-job-description">Target job description</FieldLabel>
                <Textarea
                  id="ai-job-description"
                  className="min-h-32"
                  placeholder="Paste the job description you are applying to — used by the ATS match report and the cover letter draft."
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  disabled={!aiReady}
                />
              </Field>
            )}

            <Separator />

            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <Button className="min-w-40" disabled={!canRun} onClick={() => run(tool).catch(() => {})}>
                  {running ? <Spinner className="size-4" /> : <tool.icon className="size-4" />}
                  {running ? 'Working…' : tool.cta}
                </Button>
                <p className="text-muted-foreground text-xs">
                  {resumeText
                    ? `${words} words loaded`
                    : isLoading
                      ? 'Loading resumes...'
                      : 'Resume text loads on the first run.'}
                </p>
              </div>
              {blockers.length > 0 && (
                <ul className="text-muted-foreground flex flex-col gap-1 text-[11px]">
                  {blockers.map((b) => (
                    <li key={b} className="flex items-center gap-1.5">
                      <AlertTriangle className="size-3 shrink-0 text-amber-500" />
                      {b}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <Separator />

            <div className="space-y-3">
              <p className="text-muted-foreground text-[11px] font-semibold tracking-wider uppercase">
                Result
              </p>

              {running ? (
                <div role="status" aria-live="polite" className="space-y-2.5 rounded-2xl border p-4">
                  <p className="text-muted-foreground flex items-center gap-2 text-xs">
                    <Spinner className="size-3.5" />
                    {tool.title} is running — long resumes can take a while.
                  </p>
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-11/12" />
                  <Skeleton className="h-3 w-2/3" />
                </div>
              ) : showLanguage && translateError ? (
                <Callout
                  icon={AlertTriangle}
                  title="Translation failed — no new resume was created"
                  description={translateError}
                  action={
                    <>
                      <Button size="sm" variant="outline" onClick={() => setTranslateError(null)}>
                        Dismiss
                      </Button>
                      <Button size="sm" render={<Link href="/dashboard" />}>
                        <Settings className="size-3.5" /> Dashboard
                      </Button>
                    </>
                  }
                >
                  {isAiConnectionError(translateError) && (
                    <p className="text-muted-foreground text-xs">
                      The AI service looks unreachable or rejected the request. Check the API
                      address, secret and model on the dashboard, then try again.
                    </p>
                  )}
                </Callout>
              ) : showLanguage && translatedResume ? (
                <Callout
                  tone="success"
                  icon={Languages}
                  title="Translated resume created"
                  description={`${translatedResume.title} — your original resume was left untouched.`}
                  action={
                    <Button size="sm" render={<Link href={`/resumes/${translatedResume.id}`} />}>
                      <FileText className="size-3.5" /> Open translated resume
                    </Button>
                  }
                />
              ) : error?.feature === tool.id ? (
                <Callout
                  icon={AlertTriangle}
                  title={`${tool.title} failed`}
                  description={error.message}
                  action={
                    <>
                      <Button size="sm" variant="outline" onClick={() => setError(null)}>
                        Dismiss
                      </Button>
                      <Button size="sm" render={<Link href="/dashboard" />}>
                        <Settings className="size-3.5" /> Dashboard
                      </Button>
                    </>
                  }
                >
                  {isAiConnectionError(error.message) && (
                    <p className="text-muted-foreground text-xs">
                      The AI service looks unreachable or rejected the request. Check the API
                      address, secret and model on the dashboard, then try again.
                    </p>
                  )}
                </Callout>
              ) : tool.id === 'grammar' && issues ? (
                issues.length === 0 ? (
                  <p className="text-muted-foreground text-sm">
                    No spelling or grammar problems found.
                  </p>
                ) : (
                  <div className="space-y-3">
                    <p className="text-sm font-medium">
                      {issues.length} suggestion{issues.length === 1 ? '' : 's'}
                    </p>
                    <ul className="divide-border max-h-80 divide-y overflow-y-auto rounded-2xl border">
                      {issues.map((issue, i) => (
                        <li key={`${issue.original}-${i}`} className="space-y-1 p-3">
                          <p className="text-destructive text-sm line-through">{issue.original}</p>
                          <p className="text-sm">{issue.suggestion}</p>
                          {issue.reason && (
                            <p className="text-muted-foreground text-xs">{issue.reason}</p>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )
              ) : result?.feature === tool.id ? (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-medium">{resultTitle}</p>
                    <Button variant="outline" size="sm" onClick={copy}>
                      {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                      {copied ? 'Copied' : 'Copy HTML'}
                    </Button>
                  </div>
                  <div
                    className="resume-prose max-h-96 overflow-y-auto rounded-2xl border p-3 text-sm"
                    dangerouslySetInnerHTML={{ __html: result.html }}
                  />
                  <p className="text-muted-foreground text-xs">
                    Paste this into any editor, or replace your profile/summary section with it.
                    {resumeId && (
                      <>
                        {' '}
                        <Link
                          href={`/resumes/${resumeId}`}
                          className="text-primary underline-offset-4 hover:underline"
                        >
                          Open the resume
                        </Link>
                      </>
                    )}
                  </p>
                </div>
              ) : (
                <EmptyState icon={tool.icon} title="No result yet" description={resultHint} />
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <ConfirmDialog
        open={confirmTranslate}
        onOpenChange={setConfirmTranslate}
        title="Translate into a new resume?"
        description={`This creates a separate resume named “${translatedTitle}” from “${
          selectedResume?.title ?? 'your resume'
        }” in ${language}. Your original stays untouched. Translation uses AI and may take a minute.`}
        confirmLabel="Create translated copy"
        pending={busy === 'translate'}
        onConfirm={confirmTranslateRun}
      />
    </div>
  )
}
