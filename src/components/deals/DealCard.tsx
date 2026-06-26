'use client'

import { useRouter } from 'next/navigation'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Building2, User, CalendarDays, TrendingUp } from 'lucide-react'
import { cn, formatCurrency, formatDate } from '@/lib/utils'
import type { DealWithRelations } from '@/types'

interface DealCardProps {
  deal: DealWithRelations
}

export function DealCard({ deal }: DealCardProps) {
  const router = useRouter()

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: deal.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const probabilityColor =
    deal.probability >= 75
      ? 'bg-emerald-500'
      : deal.probability >= 50
        ? 'bg-amber-400'
        : deal.probability >= 25
          ? 'bg-orange-400'
          : 'bg-slate-300'

  const contactName =
    deal.contact
      ? `${deal.contact.firstName} ${deal.contact.lastName}`
      : null

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={() => router.push(`/deals/${deal.id}`)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          router.push(`/deals/${deal.id}`)
        }
      }}
      aria-label={`Deal: ${deal.title}. Value: ${formatCurrency(deal.value)}. Click to open.`}
      className={cn(
        'group relative bg-white rounded-xl border border-gray-100 shadow-sm',
        'cursor-grab active:cursor-grabbing select-none',
        'transition-all duration-150',
        'hover:shadow-md hover:border-gray-200 hover:-translate-y-px',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1',
        isDragging && 'opacity-40 shadow-xl rotate-1 scale-105 z-50'
      )}
    >
      {/* Top accent: thin probability stripe */}
      <div className="h-0.5 w-full rounded-t-xl overflow-hidden bg-gray-100">
        <div
          className={cn('h-full rounded-t-xl transition-all duration-300', probabilityColor)}
          style={{ width: `${deal.probability}%` }}
          aria-hidden="true"
        />
      </div>

      <div className="p-3.5 space-y-3">
        {/* Title + value */}
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-medium text-gray-900 leading-snug line-clamp-2 flex-1 min-w-0">
            {deal.title}
          </h3>
          <span className="shrink-0 text-sm font-semibold text-indigo-600 font-mono tabular-nums">
            {formatCurrency(deal.value)}
          </span>
        </div>

        {/* Metadata rows */}
        <div className="space-y-1.5">
          {contactName && (
            <div className="flex items-center gap-1.5 text-xs text-gray-500">
              <User className="size-3 shrink-0 text-gray-400" aria-hidden="true" />
              <span className="truncate">{contactName}</span>
            </div>
          )}
          {deal.company && (
            <div className="flex items-center gap-1.5 text-xs text-gray-500">
              <Building2 className="size-3 shrink-0 text-gray-400" aria-hidden="true" />
              <span className="truncate">{deal.company.name}</span>
            </div>
          )}
          {deal.closeDate && (
            <div className="flex items-center gap-1.5 text-xs text-gray-500">
              <CalendarDays className="size-3 shrink-0 text-gray-400" aria-hidden="true" />
              <span className="truncate">{formatDate(deal.closeDate)}</span>
            </div>
          )}
        </div>

        {/* Footer: probability */}
        <div className="flex items-center justify-between pt-0.5 border-t border-gray-50">
          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            <TrendingUp className="size-3 shrink-0" aria-hidden="true" />
            <span>Probability</span>
          </div>
          <span
            className={cn(
              'text-xs font-mono font-semibold tabular-nums',
              deal.probability >= 75
                ? 'text-emerald-600'
                : deal.probability >= 50
                  ? 'text-amber-600'
                  : deal.probability >= 25
                    ? 'text-orange-600'
                    : 'text-slate-400'
            )}
          >
            {deal.probability}%
          </span>
        </div>
      </div>
    </div>
  )
}
