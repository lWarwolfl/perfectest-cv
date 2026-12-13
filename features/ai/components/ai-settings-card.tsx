'use client'

import { useMemo, useState } from 'react'
import { AlertTriangle, Bot, Check, ChevronDown, RefreshCcw, Search } from 'lucide-react'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Spinner } from '@/components/ui/spinner'
import { Skeleton } from '@/components/ui/skeleton'
import { useAiSettings, useSaveAiSettings } from '@/features/ai/ai.hooks'
import { listAiModelsAction } from '@/server/ai/ai.actions'
import { getErrorMessage, cn } from '@/lib/utils'

export const AI_PRESETS = [
  ['OpenAI', 'https://api.openai.com/v1'],
  ['OpenRouter', 'https://openrouter.ai/api/v1'],
  ['TokenRouter', 'https://tokenrouter.me/v1'],
  ['OpenCode Zen', 'https://opencode.ai/zen/v1'],
  ['OpenCode Go', 'https://opencode.ai/zen/go/v1'],
  ['Groq', 'https://api.groq.com/openai/v1'],
  ['Z.AI', 'https://api.z.ai/api/paas/v4'],
  ['Gemini', 'https://generativelanguage.googleapis.com/v1beta/openai'],
  ['DeepSeek', 'https://api.deepseek.com/v1'],
  ['Ollama', 'http://localhost:11434/v1'],
] as const

const AI_MODELS_STORAGE_KEY = 'ai-models-cache'

export function AiSettingsCard() {
  const { data: saved, isLoading } = useAiSettings()
  const [baseUrl, setBaseUrl] = useState<string | null>(null)
  const [apiKey, setApiKey] = useState<string | null>(null)
  const [model, setModel] = useState<string | null>(null)
  const [models, setModels] = useState<string[]>(() => {
    try {
      if (typeof window === 'undefined') return []
      const raw = window.localStorage.getItem(AI_MODELS_STORAGE_KEY)
      if (!raw) return []
      const parsed: unknown = JSON.parse(raw)
      if (!Array.isArray(parsed)) return []
      return parsed.filter((m): m is string => typeof m === 'string' && m.length > 0)
    } catch {
      return []
    }
  })
  const [modelsOpen, setModelsOpen] = useState(false)
  const [filter, setFilter] = useState('')
  const [modelError, setModelError] = useState('')

  const save = useSaveAiSettings()

  const url = baseUrl ?? saved?.baseUrl ?? ''
  const key = apiKey ?? saved?.apiKey ?? ''
  const selected = model ?? saved?.model ?? ''

  const fetchModels = useMutation({
    mutationFn: async () => {
      const ids = await listAiModelsAction(url, key)
      setModels(ids)
      setModelError('')
      setModelsOpen(true)
      try {
        window.localStorage.setItem(AI_MODELS_STORAGE_KEY, JSON.stringify(ids))
      } catch {
        return
      }
    },
    onError: (e) => {
      setModelError(getErrorMessage(e))
      toast.error(getErrorMessage(e))
    },
  })

  const filtered = useMemo(
    () => (filter ? models.filter((m) => m.toLowerCase().includes(filter.toLowerCase())) : models),
    [models, filter]
  )
  const dirty =
    url !== (saved?.baseUrl ?? '') ||
    key !== (saved?.apiKey ?? '') ||
    selected !== (saved?.model ?? '')
  const canFetch = /^https?:\/\//.test(url.trim()) && key.trim().length > 0
  const noModels = models.length === 0
  const configured = !!(saved?.baseUrl && saved?.apiKey && saved?.model)

  if (isLoading) return <Skeleton className="h-64 rounded-2xl" />

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start gap-3">
          <span className="bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-xl">
            <Bot className="size-4" />
          </span>
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle className="text-sm">AI Connection</CardTitle>
              <Badge
                variant={configured ? 'outline' : 'destructive'}
                className={cn(configured && 'border-primary/30 bg-primary/10 text-primary')}
              >
                {configured ? 'Configured' : 'Not configured'}
              </Badge>
            </div>
            <CardDescription className="text-xs">
              OpenAI-compatible API endpoint used by the AI features.
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-4">
        <Field>
          <FieldLabel htmlFor="ai-endpoint">API address</FieldLabel>
          <Input
            id="ai-endpoint"
            name="ai-endpoint"
            placeholder="https://api.openai.com/v1"
            value={url}
            autoComplete="new-password"
            onChange={(e) => setBaseUrl(e.target.value)}
          />
          <div className="flex flex-wrap gap-1.5">
            {AI_PRESETS.map(([label, base]) => {
              const active = url === base
              return (
                <button
                  key={label}
                  type="button"
                  title={base}
                  aria-pressed={active}
                  onClick={() => setBaseUrl(base)}
                  className={cn(
                    'h-9 rounded-xl border px-3 text-xs font-medium transition-colors',
                    active
                      ? 'border-primary/40 bg-primary/10 text-primary'
                      : 'border-border text-muted-foreground hover:bg-muted hover:text-foreground'
                  )}
                >
                  {label}
                </button>
              )
            })}
          </div>
        </Field>

        <Field>
          <FieldLabel htmlFor="ai-secret">API secret</FieldLabel>
          <Input
            id="ai-secret"
            type="password"
            name="ai-secret"
            placeholder="sk-..."
            value={key}
            autoComplete="new-password"
            onChange={(e) => setApiKey(e.target.value)}
          />
          <p className="text-muted-foreground text-[11px] text-pretty">
            Kept only in your browser as a secure cookie — never stored on our servers or in our
            database. Clearing your browser data deletes it, so keep a copy of your key.
          </p>
        </Field>

        <Field>
          <FieldLabel htmlFor="ai-model">Model</FieldLabel>
          <div className="flex gap-2">
            <Popover open={modelsOpen} onOpenChange={setModelsOpen}>
              <PopoverTrigger
                render={
                  <Button
                    id="ai-model"
                    aria-label="Choose model"
                    variant="outline"
                    className="min-w-0 flex-1 justify-between font-normal"
                    disabled={!models.length}
                  >
                    <span className={cn('truncate', !selected && 'text-muted-foreground')}>
                      {selected || 'Fetch models first'}
                    </span>
                    <ChevronDown className="text-muted-foreground size-4 shrink-0" />
                  </Button>
                }
              />
              <PopoverContent className="w-80 p-0">
                <div className="border-border/60 flex items-center gap-2 border-b px-2.5 py-2">
                  <Search className="text-muted-foreground size-3.5 shrink-0" />
                  <input
                    autoFocus
                    aria-label="Search models"
                    className="placeholder:text-muted-foreground w-full bg-transparent text-sm outline-none"
                    placeholder="Search models..."
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                  />
                </div>
                <div className="max-h-60 overflow-y-auto p-1">
                  {filtered.length === 0 && (
                    <p className="text-muted-foreground px-2 py-4 text-center text-xs">
                      No models match
                    </p>
                  )}
                  {filtered.map((m) => (
                    <button
                      key={m}
                      type="button"
                      className="hover:bg-accent hover:text-accent-foreground flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm"
                      onClick={() => {
                        setModel(m)
                        setModelsOpen(false)
                        setFilter('')
                      }}
                    >
                      <span className="min-w-0 flex-1 truncate">{m}</span>
                      {m === selected && <Check className="size-3.5 shrink-0" />}
                    </button>
                  ))}
                </div>
              </PopoverContent>
            </Popover>
            <Button
              variant="outline"
              className="shrink-0"
              disabled={!canFetch || fetchModels.isPending}
              onClick={() => fetchModels.mutate()}
            >
              {fetchModels.isPending ? <Spinner className="size-4" /> : <RefreshCcw className="size-4" />}
              Fetch
            </Button>
          </div>
          {noModels && !selected && (
            <p className="text-muted-foreground flex items-start gap-1.5 text-[11px]">
              <AlertTriangle className="mt-0.5 size-3 shrink-0" />
              {modelError ||
                'No models fetched yet — enter your API address and secret, then click "Fetch".'}
            </p>
          )}
          {modelError && !noModels && (
            <p className="text-destructive flex items-start gap-1.5 text-[11px]">
              <AlertTriangle className="mt-0.5 size-3 shrink-0" />
              {modelError}
            </p>
          )}
        </Field>

        <div className="mt-auto flex flex-col gap-2">
          <Button
            className="w-full"
            disabled={!canFetch || !selected || !dirty || save.isPending}
            onClick={() => save.mutate({ baseUrl: url.trim(), apiKey: key.trim(), model: selected })}
          >
            {save.isPending ? <Spinner className="size-4" /> : <Check className="size-4" />}
            Save connection
          </Button>
          <p className="text-muted-foreground text-[11px]">
            {dirty
              ? 'Unsaved changes — save to use them on the AI Tools page.'
              : 'These settings are used by every tool on the AI Tools page.'}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
