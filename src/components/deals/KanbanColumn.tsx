'use client'

import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { cn, formatCurrency } from '@/lib/utils'
import { DealCard } from './DealCard'
import type { DealWithRelations } from '@/types'

interface KanbanColumnProps {
  stage: string
  deals: DealWithRelations[]
  totalValue: number
}

type StageConfig = {
  label: string
  topBorder: string
  badgeBg: string
  badgeText: string
  emptyText: string
}

const STAGE_CONFIG: Record<string, StageConfig> = {
  LEAD: {
    label: 'Lead',
    topBorder: 'border-t-amber-400',
    badgeBg: 'bg-amber-50',
    badgeText: 'text-amber-700',
    emptyText: 'No leads yet',
  },
  QUALIFIED: {
    label: 'Qualified',
    topBorder: 'border-t-blue-500',
    badgeBg: 'bg-blue-50',
    badgeText: 'text-blue-700',
    emptyText: 'No qualified deals',
  },
  PROPOSAL: {
    label: 'Proposal',
    topBorder: 'border-t-violet-500',
    badgeBg: 'bg-violet-50',
    badgeText: 'text-violet-700',
    emptyText: 'No proposals sent',
  },
  NEGOTIATION: {
    label: 'Negotiation',
    topBorder: 'border-t-orange-500',
    badgeBg: 'bg-orange-50',
    badgeText: 'text-orange-700',
    emptyText: 'No active negotiations',
  },
  WON: {
    label: 'Won',
    topBorder: 'border-t-emerald-500',
    badgeBg: 'bg-emerald-50',
    badgeText: 'text-emerald-700',
    emptyText: 'No won deals yet',
  },
  LOST: {
    label: 'Lost',
    topBorder: 'border-t-slate-400',
    badgeBg: 'bg-slate-100',
    badgeText: 'text-slate-500',
    emptyText: 'No lost deals',
  },
}

export function KanbanColumn({ stage, deals, totalValue }: KanbanColumnProps) {
  const config = STAGE_CONFIG[stage] ?? {
    label: stage,
    topBorder: 'border-t-gray-400',
    badgeBg: 'bg-gray-100',
    badgeText: 'text-gray-600',
    emptyText: 'No deals',
  }

  const { setNodeRef, isOver } = useDroppable({ id: stage })

  const dealIds = deals.map((d) => d.id)

  return (
    <div className="flex flex-col w-72 shrink-0">
      {/* Column header */}
      <div
        className={cn(
          'bg-white rounded-xl border border-gray-100 border-t-4 shadow-sm mb-3 px-3.5 py-3',
          config.topBorder
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <h2 className="text-sm font-semibold text-gray-800 truncate">
              {config.label}
            </h2>
            <span
              className={cn(
                'inline-flex items-center justify-center rounded-md px-1.5 py-0.5',
                'text-xs font-mono font-semibold tabular-nums',
                config.badgeBg,
                config.badgeText
              )}
              aria-label={`${deals.length} deals`}
            >
              {deals.length}
            </span>
          </div>
          {totalValue > 0 && (
            <span className="text-xs font-mono font-semibold text-gray-500 tabular-nums shrink-0">
              {formatCurrency(totalValue)}
            </span>
          )}
        </div>
      </div>

      {/* Droppable area */}
      <SortableContext items={dealIds} strategy={verticalListSortingStrategy}>
        <div
          ref={setNodeRef}
          className={cn(
            'flex-1 rounded-xl min-h-48 space-y-2.5 p-2 transition-colors duration-150',
            isOver
              ? 'bg-indigo-50/60 ring-2 ring-indigo-200 ring-inset'
              : 'bg-gray-50/50'
          )}
          aria-label={`${config.label} column — drop deals here`}
        >
          {deals.map((deal) => (
            <DealCard key={deal.id} deal={deal} />
          ))}

          {deals.length === 0 && (
            <div className="flex items-center justify-center h-24 rounded-lg border border-dashed border-gray-200">
              <p className="text-xs text-gray-400 select-none">{config.emptyText}</p>
            </div>
          )}
        </div>
      </SortableContext>
    </div>
  )
}
