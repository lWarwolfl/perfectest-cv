'use client'

import { useEffect, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { saveCardAction } from '@/server/tracker/tracker.actions'
import { getErrorMessage, uid } from '@/lib/utils'
import { QUERY_KEYS } from '@/features/queries/keys'
import type { TTrackerCard } from '@/drizzle/schema'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { LabeledInput, LabeledTextarea } from '@/components/ui/labeled'
import { Plus, Trash2 } from 'lucide-react'
import { SectionLabel } from '@/features/tracker/components/section-label'

type Todo = { id: string; todo: string; done: boolean }

export function CardEditor({
  card,
  colId,
  trackerId,
  open,
  onOpenChange,
  resumes,
  letters,
}: {
  card: Partial<TTrackerCard> | null
  colId: string
  trackerId: string
  open: boolean
  onOpenChange: (v: boolean) => void
  resumes: { id: string; title: string }[]
  letters: { id: string; title: string }[]
}) {
  const qc = useQueryClient()
  const save = useMutation({
    mutationFn: (data: Partial<TTrackerCard>) => saveCardAction(data, colId, trackerId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [QUERY_KEYS.TRACKERS] })
      toast.success('Saved')
      onOpenChange(false)
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  })
  const [form, setForm] = useState<Partial<TTrackerCard>>({
    company: '',
    jobTitle: '',
    location: '',
    salary: '',
    link: '',
    tags: [],
    jobDescription: '',
    notes: '',
    todos: [],
    resumeVersionId: null,
    coverLetterVersionId: null,
  })

  useEffect(() => {
    if (card) setForm({ ...card })
  }, [card])

  const todos = (form.todos as Todo[]) || []

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{card?.id ? 'Edit job' : 'Add job'}</DialogTitle>
        </DialogHeader>
        <div className="max-h-[60vh] space-y-4 overflow-y-auto pr-1">
          <div className="grid gap-3 sm:grid-cols-2">
            <LabeledInput
              label="Company"
              placeholder="Company"
              value={(form.company as string) || ''}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
            />
            <LabeledInput
              label="Job title"
              placeholder="Job Title"
              value={(form.jobTitle as string) || ''}
              onChange={(e) => setForm({ ...form, jobTitle: e.target.value })}
            />
            <LabeledInput
              label="Location"
              placeholder="Location"
              value={(form.location as string) || ''}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
            <LabeledInput
              label="Salary"
              placeholder="Salary"
              value={(form.salary as string) || ''}
              onChange={(e) => setForm({ ...form, salary: e.target.value })}
            />
          </div>
          <LabeledInput
            label="Job URL"
            type="url"
            placeholder="https://..."
            value={(form.link as string) || ''}
            onChange={(e) => setForm({ ...form, link: e.target.value })}
          />
          <LabeledInput
            label="Tags"
            placeholder="Tags (comma-separated)"
            value={((form.tags as string[]) || []).join(', ')}
            onChange={(e) =>
              setForm({
                ...form,
                tags: e.target.value
                  .split(',')
                  .map((t) => t.trim())
                  .filter(Boolean),
              })
            }
          />
          <LabeledTextarea
            label="Job description"
            placeholder="Job Description"
            value={(form.jobDescription as string) || ''}
            onChange={(e) => setForm({ ...form, jobDescription: e.target.value })}
            className="min-h-[80px]"
          />
          <LabeledTextarea
            label="Notes"
            placeholder="Notes"
            value={(form.notes as string) || ''}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="min-h-[60px]"
          />

          <div className="space-y-3 pt-1">
            <SectionLabel>What I sent</SectionLabel>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <p className="mb-1.5 text-xs font-medium" id="card-resume-version">
                  Resume version
                </p>
                <Select
                  value={(form.resumeVersionId as string) || ''}
                  onValueChange={(v) => setForm({ ...form, resumeVersionId: v || null })}
                >
                  <SelectTrigger aria-labelledby="card-resume-version" className="w-full">
                    <SelectValue placeholder="None" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">None</SelectItem>
                    {resumes.map((r) => (
                      <SelectItem key={r.id} value={r.id}>
                        {r.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <p className="mb-1.5 text-xs font-medium" id="card-letter-version">
                  Cover letter version
                </p>
                <Select
                  value={(form.coverLetterVersionId as string) || ''}
                  onValueChange={(v) => setForm({ ...form, coverLetterVersionId: v || null })}
                >
                  <SelectTrigger aria-labelledby="card-letter-version" className="w-full">
                    <SelectValue placeholder="None" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">None</SelectItem>
                    {letters.map((l) => (
                      <SelectItem key={l.id} value={l.id}>
                        {l.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <SectionLabel>To-dos</SectionLabel>
            {todos.map((todo, i) => (
              <div key={todo.id} className="flex items-center gap-2">
                <Checkbox
                  checked={todo.done}
                  onCheckedChange={() => {
                    const next = [...todos]
                    next[i] = { ...todo, done: !todo.done }
                    setForm({ ...form, todos: next })
                  }}
                  aria-label={`Mark to-do ${i + 1} done`}
                />
                <LabeledInput
                  label={`Todo ${i + 1}`}
                  hideLabel
                  value={todo.todo}
                  onChange={(e) => {
                    const next = [...todos]
                    next[i] = { ...todo, todo: e.target.value }
                    setForm({ ...form, todos: next })
                  }}
                  className="flex-1"
                />
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="size-10 shrink-0 md:size-8"
                  aria-label={`Delete to-do ${i + 1}`}
                  onClick={() => setForm({ ...form, todos: todos.filter((_, j) => j !== i) })}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            ))}
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                setForm({ ...form, todos: [...todos, { id: uid(), todo: '', done: false }] })
              }
            >
              <Plus className="size-3.5" /> Add to-do
            </Button>
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={() => save.mutate({ ...form, id: card?.id })} disabled={save.isPending}>
            {save.isPending ? 'Saving...' : 'Save'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
