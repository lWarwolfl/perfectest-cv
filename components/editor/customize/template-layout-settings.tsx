'use client'

import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Columns2, GripVertical, RectangleHorizontal, Rows3 } from 'lucide-react'
import { CustomizeCard } from './customize-tab-layout'
import StepperSlider from './stepper-slider'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import type { Customization, TSection } from '@/features/resume/types'

interface TemplateLayoutSettingsProps {
  customization: Customization
  sections: TSection[]
  onPatch: (patch: Partial<Customization['layout']>) => void
  onReorderSections: (sectionIds: string[]) => void
  onToggleSection: (sectionId: string, hidden: boolean) => void
  showLayoutOptions?: boolean
}

const LAYOUT_OPTIONS = [
  { value: 'one', label: 'Single Column', icon: RectangleHorizontal },
  { value: 'two', label: 'Two Column', icon: Columns2 },
] as const

function SortableSectionRow({
  section,
  onToggle,
}: {
  section: TSection
  onToggle: (sectionId: string, hidden: boolean) => void
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: section.id })
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`border-border bg-card flex items-stretch gap-2 rounded-lg border pr-3 ${isDragging ? 'opacity-50' : ''}`}
    >
      <button
        ref={setActivatorNodeRef}
        type="button"
        aria-label="Drag section"
        className="text-muted-foreground/60 flex w-9 shrink-0 cursor-grab touch-none items-center justify-center active:cursor-grabbing"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="size-4" />
      </button>
      <span className="flex-1 self-center truncate py-2 text-sm">{section.displayName}</span>
      <Switch
        className="self-center"
        checked={!section.hidden}
        onCheckedChange={(v) => onToggle(section.id, !v)}
      />
    </div>
  )
}

export default function TemplateLayoutSettings({
  customization,
  sections,
  onPatch,
  onReorderSections,
  onToggleSection,
  showLayoutOptions = true,
}: TemplateLayoutSettingsProps) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }))

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = sections.findIndex((s) => s.id === active.id)
    const newIndex = sections.findIndex((s) => s.id === over.id)
    if (oldIndex < 0 || newIndex < 0) return
    onReorderSections(arrayMove(sections, oldIndex, newIndex).map((s) => s.id))
  }

  const two = customization.layout.two
  const sectionOrder = customization.layout.sectionOrder

  function columnsNow(): { leftSectionsSorted: string[]; rightSectionsSorted: string[] } {
    const current = sectionOrder?.two
    if (
      current &&
      (current.leftSectionsSorted.length > 0 || current.rightSectionsSorted.length > 0)
    ) {
      return current
    }
    const half = Math.ceil(sections.length / 2)
    return {
      leftSectionsSorted: sections.slice(0, half).map((s) => s.id),
      rightSectionsSorted: sections.slice(half).map((s) => s.id),
    }
  }

  function columnOf(sectionId: string): 'left' | 'right' {
    const current = sectionOrder?.two
    if (current?.leftSectionsSorted.includes(sectionId)) return 'left'
    if (current?.rightSectionsSorted.includes(sectionId)) return 'right'
    return columnsNow().leftSectionsSorted.includes(sectionId) ? 'left' : 'right'
  }

  function setColumn(sectionId: string, side: 'left' | 'right') {
    const current = columnsNow()
    const left = current.leftSectionsSorted.filter((id) => id !== sectionId)
    const right = current.rightSectionsSorted.filter((id) => id !== sectionId)
    ;(side === 'left' ? left : right).push(sectionId)
    onPatch({
      sectionOrder: {
        ...sectionOrder,
        two: { leftSectionsSorted: left, rightSectionsSorted: right },
      },
    })
  }

  return (
    <CustomizeCard
      title="Template & Layout"
      icon={Rows3}
      description={
        showLayoutOptions
          ? 'Choose the overall architecture of your resume.'
          : 'Layout of your cover letter.'
      }
    >
      {showLayoutOptions && (
        <div className="grid grid-cols-2 gap-3">
          {LAYOUT_OPTIONS.map((option) => {
            const active = customization.layout.selected === option.value
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => onPatch({ selected: option.value })}
                className={`flex flex-col items-center gap-2 rounded-xl border-2 p-4 text-sm font-medium transition-colors ${
                  active
                    ? 'border-primary bg-primary/5 text-primary'
                    : 'border-border text-muted-foreground hover:bg-muted/50'
                }`}
              >
                <option.icon className="size-8" />
                {option.label}
              </button>
            )
          })}
        </div>
      )}
      {showLayoutOptions && customization.layout.selected === 'two' && (
        <div className="space-y-2">
          <Label className="text-muted-foreground text-xs">Column width ratio</Label>
          <div className="flex items-center gap-3">
            <StepperSlider
              min={40}
              max={60}
              value={two.leftWidth}
              onChange={(v) =>
                onPatch({
                  two: {
                    ...two,
                    leftWidth: v,
                    rightWidth: 100 - v,
                  },
                })
              }
            />
            <span className="text-foreground w-16 text-right text-sm font-semibold">
              {two.leftWidth}/{two.rightWidth}
            </span>
          </div>
          <div className="flex items-center justify-between pt-1">
            <Label htmlFor="layout-column-divider" className="cursor-pointer text-sm">
              Divider between columns
            </Label>
            <Switch
              id="layout-column-divider"
              checked={Boolean(two.divider)}
              onCheckedChange={(v) => onPatch({ two: { ...two, divider: v } })}
            />
          </div>
        </div>
      )}
      {showLayoutOptions && customization.layout.selected === 'two' && sections.length > 0 && (
        <div className="space-y-2">
          <Label className="text-muted-foreground text-xs">Which column each section sits in</Label>
          <div className="space-y-1.5">
            {sections.map((section) => {
              const side = columnOf(section.id)
              return (
                <div
                  key={section.id}
                  className="border-border bg-card flex items-center gap-2 rounded-lg border px-3 py-1.5"
                >
                  <span className="flex-1 self-center truncate py-2 text-sm">
                    {section.displayName}
                  </span>
                  <div className="bg-muted flex rounded-lg p-0.5">
                    {(['left', 'right'] as const).map((s) => (
                      <button
                        key={s}
                        type="button"
                        aria-label={`Move ${section.displayName} to ${s} column`}
                        aria-pressed={side === s}
                        onClick={() => setColumn(section.id, s)}
                        className={`rounded-md px-2 py-1 text-xs font-medium capitalize transition-colors ${
                          side === s
                            ? 'bg-card text-foreground shadow-xs'
                            : 'text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
      {sections.length > 0 && (
        <div className="space-y-2">
          <Label className="text-muted-foreground text-xs">Section order & visibility</Label>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={sections.map((s) => s.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-2">
                {sections.map((section) => (
                  <SortableSectionRow
                    key={section.id}
                    section={section}
                    onToggle={onToggleSection}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        </div>
      )}
    </CustomizeCard>
  )
}
