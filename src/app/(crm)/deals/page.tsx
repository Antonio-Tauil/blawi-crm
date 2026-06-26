'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { Plus, Search, SlidersHorizontal, TrendingUp, X } from 'lucide-react'
import { KanbanBoard } from '@/components/deals/KanbanBoard'
import { Modal } from '@/components/ui/Modal'
import { DealForm } from '@/components/deals/DealForm'
import PageHeader from '@/components/layout/PageHeader'
import { cn, formatCurrency } from '@/lib/utils'
import type { DealWithRelations, CreateDealInput } from '@/types'

/* ─── Stage filter options ──────────────────────────────────────────────── */
const STAGE_OPTIONS = [
  { value: '', label: 'All stages' },
  { value: 'LEAD', label: 'Lead' },
  { value: 'QUALIFIED', label: 'Qualified' },
  { value: 'PROPOSAL', label: 'Proposal' },
  { value: 'NEGOTIATION', label: 'Negotiation' },
  { value: 'WON', label: 'Won' },
  { value: 'LOST', label: 'Lost' },
]

/* ─── Pipeline summary stat ─────────────────────────────────────────────── */
interface PipelineStat {
  label: string
  value: string
  sub?: string
  accent: string
}

function buildStats(deals: DealWithRelations[]): PipelineStat[] {
  const active = deals.filter((d) => d.stage !== 'WON' && d.stage !== 'LOST')
  const won = deals.filter((d) => d.stage === 'WON')
  const pipeline = active.reduce((s, d) => s + d.value, 0)
  const weighted = active.reduce((s, d) => s + d.value * (d.probability / 100), 0)
  const wonValue = won.reduce((s, d) => s + d.value, 0)

  return [
    {
      label: 'Pipeline',
      value: formatCurrency(pipeline),
      sub: `${active.length} open deal${active.length !== 1 ? 's' : ''}`,
      accent: 'text-indigo-600',
    },
    {
      label: 'Weighted',
      value: formatCurrency(weighted),
      sub: 'probability-adjusted',
      accent: 'text-violet-600',
    },
    {
      label: 'Closed won',
      value: formatCurrency(wonValue),
      sub: `${won.length} deal${won.length !== 1 ? 's' : ''}`,
      accent: 'text-emerald-600',
    },
  ]
}

/* ─── Component ─────────────────────────────────────────────────────────── */
export default function DealsPage() {
  const [deals, setDeals] = useState<DealWithRelations[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Filters
  const [search, setSearch] = useState('')
  const [stageFilter, setStageFilter] = useState('')
  const [showFilters, setShowFilters] = useState(false)

  // Modal
  const [modalOpen, setModalOpen] = useState(false)
  const [contacts, setContacts] = useState<{ id: string; firstName: string; lastName: string }[]>([])
  const [companies, setCompanies] = useState<{ id: string; name: string }[]>([])
  const [creating, setCreating] = useState(false)

  // Debounced search
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [debouncedSearch, setDebouncedSearch] = useState('')

  useEffect(() => {
    if (searchTimer.current) clearTimeout(searchTimer.current)
    searchTimer.current = setTimeout(() => setDebouncedSearch(search), 300)
    return () => { if (searchTimer.current) clearTimeout(searchTimer.current) }
  }, [search])

  /* Fetch deals */
  const fetchDeals = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const qs = new URLSearchParams()
      if (debouncedSearch) qs.set('search', debouncedSearch)
      if (stageFilter) qs.set('stage', stageFilter)
      qs.set('limit', '100')

      const res = await fetch(`/api/deals?${qs}`)
      if (!res.ok) throw new Error('Failed to load deals')
      const json = await res.json()
      setDeals(json.deals ?? [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }, [debouncedSearch, stageFilter])

  useEffect(() => { fetchDeals() }, [fetchDeals])

  /* Fetch contacts + companies for the new-deal form */
  const fetchFormData = useCallback(async () => {
    try {
      const [cRes, coRes] = await Promise.all([
        fetch('/api/contacts?limit=200'),
        fetch('/api/companies?limit=200'),
      ])
      const [cJson, coJson] = await Promise.all([cRes.json(), coRes.json()])
      setContacts(cJson.contacts ?? cJson.data ?? [])
      setCompanies(coJson.companies ?? coJson.data ?? [])
    } catch {
      // Non-critical — form still works without these
    }
  }, [])

  function handleOpenModal() {
    fetchFormData()
    setModalOpen(true)
  }

  /* Create deal */
  async function handleCreate(data: CreateDealInput) {
    setCreating(true)
    try {
      const res = await fetch('/api/deals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body.error ?? 'Failed to create deal')
      }
      setModalOpen(false)
      await fetchDeals()
    } finally {
      setCreating(false)
    }
  }

  /* Stage drag-and-drop */
  const handleStageChange = useCallback(async (dealId: string, stage: string) => {
    const res = await fetch(`/api/deals/${dealId}/stage`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stage }),
    })
    if (!res.ok) throw new Error('Stage update failed')
  }, [])

  const stats = buildStats(deals)
  const hasActiveFilters = debouncedSearch || stageFilter

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Page header */}
      <PageHeader
        title="Deals"
        description="Drag cards between stages to move deals through your pipeline."
        action={
          <button
            onClick={handleOpenModal}
            className={cn(
              'inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium',
              'bg-indigo-600 text-white',
              'hover:bg-indigo-700 active:bg-indigo-800',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2',
              'transition-colors duration-150'
            )}
          >
            <Plus size={16} strokeWidth={2.5} aria-hidden="true" />
            New deal
          </button>
        }
      />

      {/* Pipeline summary strip */}
      <div
        className="grid grid-cols-3 gap-3 mb-5 rounded-xl border border-gray-100 bg-white shadow-sm overflow-hidden"
        aria-label="Pipeline summary"
      >
        {stats.map((stat, i) => (
          <div
            key={stat.label}
            className={cn(
              'px-5 py-4',
              i < stats.length - 1 && 'border-r border-gray-100'
            )}
          >
            <p className="text-xs font-medium text-gray-400 uppercase tracking-widest mb-1">
              {stat.label}
            </p>
            <p
              className={cn(
                'font-semibold tabular-nums leading-none',
                stat.accent
              )}
              style={{ fontSize: '1.375rem', letterSpacing: '-0.02em' }}
            >
              {stat.value}
            </p>
            {stat.sub && (
              <p className="text-xs text-gray-400 mt-1">{stat.sub}</p>
            )}
          </div>
        ))}
      </div>

      {/* Filter bar */}
      <div className="flex items-center gap-3 mb-5">
        {/* Search */}
        <div className="relative flex-1 max-w-xs">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
            size={15}
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search deals…"
            className={cn(
              'w-full pl-9 pr-4 h-9 rounded-lg border text-sm',
              'border-gray-200 bg-white text-gray-900 placeholder:text-gray-400',
              'focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20',
              'transition-colors duration-150'
            )}
            aria-label="Search deals by title"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Stage filter */}
        <button
          onClick={() => setShowFilters((f) => !f)}
          aria-pressed={showFilters}
          aria-label={showFilters ? 'Hide filters' : 'Show filters'}
          className={cn(
            'inline-flex items-center gap-2 h-9 px-3 rounded-lg border text-sm font-medium transition-colors duration-150',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2',
            showFilters || stageFilter
              ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
              : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300 hover:text-gray-900'
          )}
        >
          <SlidersHorizontal size={14} aria-hidden="true" />
          Filter
          {stageFilter && (
            <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-indigo-600 text-white text-[10px] font-bold leading-none">
              1
            </span>
          )}
        </button>

        {/* Clear all filters */}
        {hasActiveFilters && (
          <button
            onClick={() => { setSearch(''); setStageFilter('') }}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-gray-200 bg-white text-sm text-gray-500 hover:text-gray-700 hover:border-gray-300 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <X size={13} aria-hidden="true" />
            Clear
          </button>
        )}

        {/* Total deals count — right-aligned */}
        {!loading && (
          <span className="ml-auto text-xs text-gray-400 tabular-nums">
            {deals.length} deal{deals.length !== 1 ? 's' : ''}
          </span>
        )}
      </div>

      {/* Expanded filter panel */}
      {showFilters && (
        <div className="flex items-center gap-3 mb-5 px-4 py-3 bg-white rounded-xl border border-gray-100 shadow-sm">
          <label htmlFor="stage-filter" className="text-xs font-medium text-gray-500 shrink-0">
            Stage
          </label>
          <div className="flex items-center gap-2 flex-wrap">
            {STAGE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setStageFilter(opt.value === stageFilter ? '' : opt.value)}
                aria-pressed={stageFilter === opt.value}
                className={cn(
                  'inline-flex items-center h-7 px-3 rounded-full text-xs font-medium transition-colors duration-150',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500',
                  stageFilter === opt.value
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Error state */}
      {error && (
        <div
          role="alert"
          className="flex items-center gap-3 px-4 py-3 mb-5 rounded-xl border border-red-100 bg-red-50 text-sm text-red-700"
        >
          <TrendingUp className="size-4 shrink-0 text-red-400" aria-hidden="true" />
          {error}
          <button
            onClick={fetchDeals}
            className="ml-auto text-xs font-medium text-red-600 hover:text-red-800 underline underline-offset-2 transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading skeleton */}
      {loading && (
        <div
          className="flex gap-4 overflow-hidden pb-2"
          aria-label="Loading deals…"
          aria-busy="true"
        >
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="w-72 shrink-0 space-y-2.5">
              {/* Column header skeleton */}
              <div className="h-12 rounded-xl bg-white border border-gray-100 animate-pulse" />
              {/* Card skeletons */}
              {Array.from({ length: i % 3 === 0 ? 3 : i % 3 === 1 ? 2 : 1 }).map((_, j) => (
                <div
                  key={j}
                  className="h-28 rounded-xl bg-white border border-gray-100 animate-pulse"
                  style={{ animationDelay: `${(i * 3 + j) * 60}ms` }}
                />
              ))}
            </div>
          ))}
        </div>
      )}

      {/* Board — full remaining height, scroll handled inside */}
      {!loading && !error && (
        <div className="flex-1 min-h-0 overflow-x-auto">
          <KanbanBoard deals={deals} onStageChange={handleStageChange} />
        </div>
      )}

      {/* New deal modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="New deal" size="md">
        <DealForm
          contacts={contacts}
          companies={companies}
          onSubmit={handleCreate}
        />
      </Modal>
    </div>
  )
}
