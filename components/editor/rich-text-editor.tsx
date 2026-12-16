'use client'

import { useState } from 'react'
import { EditorContent, useEditor, useEditorState } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import TextAlign from '@tiptap/extension-text-align'
import { toast } from 'sonner'
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Italic,
  Link as LinkIcon,
  List,
  Loader2,
  Sparkles,
  Underline as UnderlineIcon,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { aiTransformAction, checkGrammarAction } from '@/server/ai/ai.actions'
import { useAiSettings } from '@/features/ai/ai.hooks'
import type { GrammarIssue } from '@/features/ai/grammar'
import { getErrorMessage } from '@/lib/utils'

interface RichTextEditorProps {
  onUpdate: (content: string) => void
  value?: string
  compact?: boolean
}

const TOOLBAR_FOCUS =
  'focus-visible:bg-primary focus-visible:text-primary-foreground focus-visible:hover:bg-primary/90 dark:focus-visible:hover:bg-primary/90'

const AI_LANGUAGES = [
  'English',
  'Persian (فارسی)',
  'German',
  'French',
  'Spanish',
  'Arabic',
  'Turkish',
]

const AI_ACTIONS = [
  { feature: 'improve', label: 'Improve writing' },
  { feature: 'grammar', label: 'Check spelling & grammar' },
  { feature: 'summary', label: 'Generate summary' },
  { feature: 'bullet', label: 'Turn into achievement bullets' },
] as const

export default function RichTextEditor({
  onUpdate,
  value = '',
  compact = false,
}: RichTextEditorProps) {
  const [aiOpen, setAiOpen] = useState(false)
  const [aiBusy, setAiBusy] = useState<string | null>(null)
  const [aiLang, setAiLang] = useState(AI_LANGUAGES[0])
  const [aiIssues, setAiIssues] = useState<GrammarIssue[] | null>(null)
  const { data: aiSettings } = useAiSettings()
  const aiReady = !!(aiSettings?.baseUrl && aiSettings?.apiKey && aiSettings?.model)

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ link: { openOnClick: false } }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
    ],
    immediatelyRender: false,
    content: value,
    editable: true,
    onUpdate: ({ editor }) => {
      onUpdate(editor.getHTML())
    },
  })

  const state = useEditorState({
    editor,
    selector: ({ editor }) => ({
      bold: editor?.isActive('bold') ?? false,
      italic: editor?.isActive('italic') ?? false,
      underline: editor?.isActive('underline') ?? false,
      bulletList: editor?.isActive('bulletList') ?? false,
      link: editor?.isActive('link') ?? false,
      alignment:
        editor?.getAttributes('paragraph').textAlign ||
        editor?.getAttributes('heading').textAlign ||
        'left',
    }),
  })

  if (!editor || !state) return null

  const linkActive = state.link

  const toggleBold = () => editor.chain().focus().toggleBold().run()
  const toggleItalic = () => editor.chain().focus().toggleItalic().run()
  const toggleUnderline = () => editor.chain().focus().toggleUnderline().run()
  const toggleBulletList = () => editor.chain().focus().toggleBulletList().run()
  const toggleLink = () => {
    if (linkActive) {
      editor.chain().focus().unsetLink().run()
      return
    }
    const url = window.prompt('Link URL')
    if (!url) return
    editor.chain().focus().setLink({ href: url }).run()
  }
  const setTextAlign = (align: 'left' | 'center' | 'right' | 'justify') => {
    editor.chain().focus().setTextAlign(align).run()
  }
  const runAi = async (feature: 'improve' | 'grammar' | 'summary' | 'translate' | 'bullet') => {
    const text = editor.getText().trim()
    if (!text) {
      toast.error('Nothing to work with — write some content first')
      return
    }
    setAiBusy(feature)
    try {
      if (feature === 'grammar') {
        setAiIssues(await checkGrammarAction(text))
        return
      }
      const html = await aiTransformAction({
        feature,
        text,
        ...(feature === 'translate' ? { language: aiLang } : {}),
      })
      editor.commands.setContent(html)
      onUpdate(html)
      toast.success('AI suggestion applied')
      setAiOpen(false)
    } catch (e) {
      toast.error(getErrorMessage(e))
    } finally {
      setAiBusy(null)
    }
  }

  const applyIssue = (issue: GrammarIssue) => {
    let from = -1
    editor.state.doc.descendants((node, pos) => {
      if (from >= 0 || !node.isText || !node.text) return
      const i = node.text.indexOf(issue.original)
      if (i >= 0) from = pos + i
    })
    if (from < 0) {
      toast.error('That text is no longer in this field')
      return
    }
    editor
      .chain()
      .focus()
      .insertContentAt(
        { from, to: from + issue.original.length },
        { type: 'text', text: issue.suggestion }
      )
      .run()
    onUpdate(editor.getHTML())
    setAiIssues((prev) => prev?.filter((i) => i !== issue) ?? null)
  }

  return (
    <div className="border-input bg-background focus-within:border-ring focus-within:ring-ring/20 overflow-hidden rounded-xl border shadow-xs transition-[border-color,box-shadow] focus-within:ring-3">
      <div className="border-border/60 bg-muted/40 flex min-h-12 flex-wrap items-center gap-1 border-b p-2">
        <Button
          type="button"
          variant={state.bold ? 'default' : 'ghost'}
          size="icon-sm"
          aria-label="Bold"
          title="Bold"
          aria-pressed={state.bold}
          onClick={toggleBold}
          className={TOOLBAR_FOCUS}
        >
          <Bold className="size-4" />
        </Button>
        <Button
          type="button"
          variant={state.italic ? 'default' : 'ghost'}
          size="icon-sm"
          aria-label="Italic"
          title="Italic"
          aria-pressed={state.italic}
          onClick={toggleItalic}
          className={TOOLBAR_FOCUS}
        >
          <Italic className="size-4" />
        </Button>
        <Button
          type="button"
          variant={state.underline ? 'default' : 'ghost'}
          size="icon-sm"
          aria-label="Underline"
          title="Underline"
          aria-pressed={state.underline}
          onClick={toggleUnderline}
          className={TOOLBAR_FOCUS}
        >
          <UnderlineIcon className="size-4" />
        </Button>
        <Button
          type="button"
          variant={state.bulletList ? 'default' : 'ghost'}
          size="icon-sm"
          aria-label="Bullet list"
          title="Bullet list"
          aria-pressed={state.bulletList}
          onClick={toggleBulletList}
          className={TOOLBAR_FOCUS}
        >
          <List className="size-4" />
        </Button>
        <Button
          type="button"
          variant={state.link ? 'default' : 'ghost'}
          size="icon-sm"
          aria-label="Link"
          title="Link"
          aria-pressed={state.link}
          onClick={toggleLink}
          className={TOOLBAR_FOCUS}
        >
          <LinkIcon className="size-4" />
        </Button>
        <div
          role="group"
          aria-label="Text alignment"
          className="border-border ml-1 flex items-center gap-1 border-l pl-2"
        >
          <Button
            type="button"
            variant={state.alignment === 'left' ? 'default' : 'ghost'}
            size="icon-sm"
            aria-label="Align left"
            title="Align left"
            aria-pressed={state.alignment === 'left'}
            onClick={() => setTextAlign('left')}
            className={TOOLBAR_FOCUS}
          >
            <AlignLeft className="size-4" />
          </Button>
          <Button
            type="button"
            variant={state.alignment === 'center' ? 'default' : 'ghost'}
            size="icon-sm"
            aria-label="Align center"
            title="Align center"
            aria-pressed={state.alignment === 'center'}
            onClick={() => setTextAlign('center')}
            className={TOOLBAR_FOCUS}
          >
            <AlignCenter className="size-4" />
          </Button>
          <Button
            type="button"
            variant={state.alignment === 'right' ? 'default' : 'ghost'}
            size="icon-sm"
            aria-label="Align right"
            title="Align right"
            aria-pressed={state.alignment === 'right'}
            onClick={() => setTextAlign('right')}
            className={TOOLBAR_FOCUS}
          >
            <AlignRight className="size-4" />
          </Button>
          <Button
            type="button"
            variant={state.alignment === 'justify' ? 'default' : 'ghost'}
            size="icon-sm"
            aria-label="Align justify"
            title="Align justify"
            aria-pressed={state.alignment === 'justify'}
            onClick={() => setTextAlign('justify')}
            className={TOOLBAR_FOCUS}
          >
            <AlignJustify className="size-4" />
          </Button>
        </div>
        {aiReady && (
          <Popover
            open={aiOpen}
            onOpenChange={(open) => {
              setAiOpen(open)
              if (!open) setAiIssues(null)
            }}
          >
            <PopoverTrigger
              render={
                <Button variant="outline" size="sm" className="ml-auto" title="AI suggestions">
                  {aiBusy ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="size-3.5" />
                  )}
                  AI
                </Button>
              }
            />
            <PopoverContent className="w-72 p-1" align="end">
              {aiIssues ? (
                aiIssues.length === 0 ? (
                  <p className="text-muted-foreground px-2 py-3 text-xs">
                    No spelling or grammar problems found.
                  </p>
                ) : (
                  <>
                    <p className="text-muted-foreground px-2 py-1.5 text-xs font-medium">
                      {aiIssues.length} problem{aiIssues.length === 1 ? '' : 's'} — click to fix
                    </p>
                    <div className="max-h-64 overflow-y-auto">
                      {aiIssues.map((issue, i) => (
                        <button
                          key={`${issue.original}-${i}`}
                          type="button"
                          className="hover:bg-accent hover:text-accent-foreground w-full rounded-md px-2 py-1.5 text-left text-xs"
                          onClick={() => applyIssue(issue)}
                        >
                          <span className="block line-through opacity-60">{issue.original}</span>
                          <span className="block">{issue.suggestion}</span>
                          {issue.reason && (
                            <span className="text-muted-foreground block text-[11px]">
                              {issue.reason}
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  </>
                )
              ) : (
                <>
                  {AI_ACTIONS.map((a) => (
                    <button
                      key={a.feature}
                      type="button"
                      disabled={!!aiBusy}
                      className="hover:bg-accent hover:text-accent-foreground flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm disabled:opacity-50"
                      onClick={() => runAi(a.feature)}
                    >
                      {aiBusy === a.feature ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="size-3.5" />
                      )}
                      {a.label}
                    </button>
                  ))}
                  <div className="bg-border my-1 h-px" />
                  <div className="flex items-center gap-1 px-1 py-1">
                    <Select value={aiLang} onValueChange={(v) => setAiLang(v ?? '')}>
                      <SelectTrigger size="sm" aria-label="Translate to" className="min-w-0 flex-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {AI_LANGUAGES.map((l) => (
                          <SelectItem key={l} value={l}>
                            {l}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button
                      variant="outline"
                      size="xs"
                      disabled={!!aiBusy}
                      onClick={() => runAi('translate')}
                    >
                      {aiBusy === 'translate' ? <Loader2 className="size-3 animate-spin" /> : null}
                      Translate
                    </Button>
                  </div>
                </>
              )}
            </PopoverContent>
          </Popover>
        )}
      </div>
      <div
        className={`text-foreground resume-prose p-4 text-sm leading-relaxed [&_.ProseMirror]:outline-none ${compact ? '[&_.ProseMirror]:min-h-16' : '[&_.ProseMirror]:min-h-36'}`}
      >
        <EditorContent editor={editor} />
      </div>
    </div>
  )
}
