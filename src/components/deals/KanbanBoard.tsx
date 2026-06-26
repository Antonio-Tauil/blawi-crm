'use client'

import { useState, useCallback } from 'react'
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCorners,
} from '@dnd-kit/core'
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import { KanbanColumn } from './KanbanColumn'
import { DealCard } from './DealCard'
import type { DealWithRelations } from '@/types'

const STAGES = [
  'LEAD',
  'QUALIFIED',
  'PROPOSAL',
  'NEGOTIATION',
  'WON',
  'LOST',
] as const

type Stage = (typeof STAGES)[number]

interface KanbanBoardProps {
  deals: DealWithRelations[]
  onStageChange: (dealId: string, stage: string) => Promise<void>
}

function groupDealsByStage(deals: DealWithRelations[]): Record<Stage, DealWithRelations[]> {
  const grouped = Object.fromEntries(STAGES.map((s) => [s, []])) as unknown as Record<Stage, DealWithRelations[]>
  for (const deal of deals) {
    const stage = deal.stage as Stage
    if (grouped[stage]) {
      grouped[stage].push(deal)
    }
  }
  return grouped
}

function totalValue(deals: DealWithRelations[]): number {
  return deals.reduce((sum, d) => sum + d.value, 0)
}

export function KanbanBoard({ deals: initialDeals, onStageChange }: KanbanBoardProps) {
  const [deals, setDeals] = useState<DealWithRelations[]>(initialDeals)
  const [activeDeal, setActiveDeal] = useState<DealWithRelations | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        // Require 8px movement before drag starts — prevents accidental drags on click
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const grouped = groupDealsByStage(deals)

  const handleDragStart = useCallback(
    (event: DragStartEvent) => {
      const deal = deals.find((d) => d.id === event.active.id)
      setActiveDeal(deal ?? null)
    },
    [deals]
  )

  const handleDragEnd = useCallback(
    async (event: DragEndEvent) => {
      setActiveDeal(null)

      const { active, over } = event
      if (!over) return

      const draggedDealId = active.id as string

      // `over.id` can be either a stage string (column droppable) or another deal's id
      // Resolve the target stage
      let targetStage: string | null = null

      const isStage = (STAGES as readonly string[]).includes(over.id as string)
      if (isStage) {
        targetStage = over.id as string
      } else {
        // over.id is a deal id — find that deal's stage
        const overDeal = deals.find((d) => d.id === over.id)
        targetStage = overDeal?.stage ?? null
      }

      if (!targetStage) return

      const draggedDeal = deals.find((d) => d.id === draggedDealId)
      if (!draggedDeal || draggedDeal.stage === targetStage) return

      // Optimistic update
      setDeals((prev) =>
        prev.map((d) =>
          d.id === draggedDealId ? { ...d, stage: targetStage as DealWithRelations['stage'] } : d
        )
      )

      try {
        await onStageChange(draggedDealId, targetStage)
      } catch {
        // Rollback on failure
        setDeals((prev) =>
          prev.map((d) =>
            d.id === draggedDealId ? { ...d, stage: draggedDeal.stage } : d
          )
        )
      }
    },
    [deals, onStageChange]
  )

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      {/* Horizontal scroll container */}
      <div
        className="flex gap-4 overflow-x-auto pb-6 pt-1 px-1"
        style={{ scrollbarWidth: 'thin', scrollbarColor: '#e5e7eb transparent' }}
        role="region"
        aria-label="Deals pipeline board"
      >
        {STAGES.map((stage) => (
          <KanbanColumn
            key={stage}
            stage={stage}
            deals={grouped[stage]}
            totalValue={totalValue(grouped[stage])}
          />
        ))}
      </div>

      {/* Drag overlay — renders the card being dragged at pointer position */}
      <DragOverlay dropAnimation={{ duration: 180, easing: 'ease' }}>
        {activeDeal ? (
          <div className="rotate-1 scale-105 opacity-95">
            <DealCard deal={activeDeal} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}
