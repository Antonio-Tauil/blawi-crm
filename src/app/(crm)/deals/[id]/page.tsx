import { notFound } from 'next/navigation'
import Link from 'next/link'
import { cookies } from 'next/headers'
import {
  ArrowLeft,
  CalendarDays,
  TrendingUp,
  User,
  Building2,
  Pencil,
  DollarSign,
  FileText,
} from 'lucide-react'
import { formatCurrency, formatDate, getDealStageColor, cn } from '@/lib/utils'
import { Avatar } from '@/components/ui/Avatar'
import ActivityTimeline from '@/components/contacts/ActivityTimeline'
import NotesList from '@/components/notes/NotesList'
import { DocumentCard } from '@/components/documents/DocumentCard'
import type { DealWithRelations, TaskSummary } from '@/types'

/* ─── Stage display config ──────────────────────────────────────────────── */
const STAGE_CONFIG: Record<
  string,
  {
    label: string
    /** The aesthetic risk: a full-bleed gradient band whose hue encodes the
     *  stage at a glance. Each colour is drawn from the design system's
     *  existing stage palette so it reads as part of the same system. */
    gradientCss: string
    badgeClass: string
  }
> = {
  LEAD: {
    label: 'Lead',
    gradientCss: 'linear-gradient(90deg, #f59e0b 0%, #fbbf24 100%)',
    badgeClass: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200/80',
  },
  QUALIFIED: {
    label: 'Qualified',
    gradientCss: 'linear-gradient(90deg, #3b82f6 0%, #60a5fa 100%)',
    badgeClass: 'bg-blue-50 text-blue-700 ring-1 ring-blue-200/80',
  },
  PROPOSAL: {
    label: 'Proposal',
    gradientCss: 'linear-gradient(90deg, #7c3aed 0%, #a78bfa 100%)',
    badgeClass: 'bg-violet-50 text-violet-700 ring-1 ring-violet-200/80',
  },
  NEGOTIATION: {
    label: 'Negotiation',
    gradientCss: 'linear-gradient(90deg, #ea580c 0%, #fb923c 100%)',
    badgeClass: 'bg-orange-50 text-orange-700 ring-1 ring-orange-200/80',
  },
  WON: {
    label: 'Won',
    gradientCss: 'linear-gradient(90deg, #059669 0%, #34d399 100%)',
    badgeClass: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80',
  },
  LOST: {
    label: 'Lost',
    gradientCss: 'linear-gradient(90deg, #64748b 0%, #94a3b8 100%)',
    badgeClass: 'bg-slate-100 text-slate-500 ring-1 ring-slate-200/80',
  },
}

/* ─── Inline sub-section heading ───────────────────────────────────────── */
function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-4">
      {children}
    </h3>
  )
}

/* ─── Probability gauge ─────────────────────────────────────────────────── */
function ProbabilityGauge({ value }: { value: number }) {
  const color =
    value >= 75
      ? '#059669'
      : value >= 50
        ? '#f59e0b'
        : value >= 25
          ? '#ea580c'
          : '#94a3b8'

  return (
    <div className="flex items-center gap-3">
      <div
        className="flex-1 h-1.5 rounded-full bg-gray-100 overflow-hidden"
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Close probability: ${value}%`}
      >
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${value}%`, background: color }}
        />
      </div>
      <span
        className="text-sm font-semibold tabular-nums shrink-0"
        style={{ color }}
      >
        {value}%
      </span>
    </div>
  )
}

/* ─── Metadata row item ─────────────────────────────────────────────────── */
function MetaRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.FC<{ className?: string; size?: number }>
  label: string
  value: React.ReactNode
}) {
  return (
    <div className="flex items-start gap-3 py-2.5 border-b border-gray-50 last:border-b-0">
      <Icon className="mt-0.5 shrink-0 text-gray-400" size={14} />
      <span className="text-xs text-gray-400 w-20 shrink-0 leading-5">{label}</span>
      <span className="text-sm text-gray-900 font-medium leading-5 min-w-0 break-words">
        {value}
      </span>
    </div>
  )
}

/* ─── Empty placeholder ─────────────────────────────────────────────────── */
function EmptyPlaceholder({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-8 rounded-xl border border-dashed border-gray-200">
      <p className="text-xs text-gray-400">{message}</p>
    </div>
  )
}

/* ─── Data fetcher ──────────────────────────────────────────────────────── */
async function getDeal(id: string): Promise<DealWithRelations | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get('token')?.value

  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL ??
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000')

  const res = await fetch(`${baseUrl}/api/deals/${id}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    cache: 'no-store',
  })

  if (res.status === 404) return null
  if (!res.ok) throw new Error('Failed to load deal')

  return res.json() as Promise<DealWithRelations>
}

/* ─── Page ──────────────────────────────────────────────────────────────── */
export default async function DealDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const deal = await getDeal(id)

  if (!deal) notFound()

  const stageCfg = STAGE_CONFIG[deal.stage] ?? {
    label: deal.stage,
    gradientCss: 'linear-gradient(90deg, #6366f1 0%, #818cf8 100%)',
    badgeClass: 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/80',
  }

  const contactName = deal.contact
    ? `${deal.contact.firstName} ${deal.contact.lastName}`
    : null

  /* Documents: the API returns a nested `documents` array.
     The type is DealWithRelations which uses `DocumentWithRelations[]`.
     We cast safely — if documents are absent we fall back to empty. */
  const documents = (deal as unknown as { documents?: unknown[] }).documents ?? []

  const tasks: TaskSummary[] = deal.tasks ?? []
  const activities = deal.activities ?? []
  const notes = deal.notes ?? []

  return (
    <div>
      {/* Back navigation */}
      <div className="mb-6">
        <Link
          href="/deals"
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 transition-colors duration-150 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded"
        >
          <ArrowLeft
            size={15}
            className="transition-transform duration-150 group-hover:-translate-x-0.5"
            aria-hidden="true"
          />
          Back to deals
        </Link>
      </div>

      {/* ── Hero card ──────────────────────────────────────────────────── */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden mb-6">
        {/* The aesthetic risk: a 4px stage-coloured gradient rule that spans
            the full width of the card, immediately broadcasting the deal's
            stage before a word is read. */}
        <div
          aria-hidden="true"
          style={{
            height: '4px',
            background: stageCfg.gradientCss,
          }}
        />

        <div className="px-6 py-5">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            {/* Left: title + badges */}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                {/* Stage badge */}
                <span
                  className={cn(
                    'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold',
                    stageCfg.badgeClass
                  )}
                >
                  <TrendingUp size={11} aria-hidden="true" />
                  {stageCfg.label}
                </span>
              </div>

              <h1
                className="font-semibold text-gray-900 leading-tight mb-4"
                style={{ fontSize: '1.5rem', letterSpacing: '-0.025em' }}
              >
                {deal.title}
              </h1>

              {/* Value — the hero number */}
              <div className="flex items-baseline gap-2 mb-5">
                <span
                  className="font-bold text-indigo-600 tabular-nums leading-none"
                  style={{ fontSize: '2rem', letterSpacing: '-0.03em' }}
                >
                  {formatCurrency(deal.value)}
                </span>
                <span className="text-sm text-gray-400 font-normal">deal value</span>
              </div>

              {/* Probability gauge */}
              <div className="max-w-xs">
                <p className="text-xs font-medium text-gray-400 mb-1.5">
                  Close probability
                </p>
                <ProbabilityGauge value={deal.probability} />
              </div>
            </div>

            {/* Right: metadata + edit button */}
            <div className="flex flex-col items-end gap-3 shrink-0">
              <Link
                href={`/deals/${deal.id}/edit`}
                className={cn(
                  'inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium',
                  'bg-white border border-gray-200 text-gray-700',
                  'hover:border-gray-300 hover:bg-gray-50',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2',
                  'transition-colors duration-150'
                )}
              >
                <Pencil size={14} aria-hidden="true" />
                Edit deal
              </Link>

              {deal.closeDate && (
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <CalendarDays size={14} className="text-gray-400" aria-hidden="true" />
                  <span>
                    Closes{' '}
                    <time
                      dateTime={
                        typeof deal.closeDate === 'string'
                          ? deal.closeDate
                          : deal.closeDate.toISOString()
                      }
                      className="font-medium text-gray-700"
                    >
                      {formatDate(deal.closeDate)}
                    </time>
                  </span>
                </div>
              )}

              <div className="flex items-center gap-2 text-xs text-gray-400">
                <Avatar name={deal.owner.name} size="sm" />
                <span>Owned by {deal.owner.name}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Two-column body ────────────────────────────────────────────── */}
      <div className="flex gap-6 items-start">

        {/* Left column (2/3): activity, tasks, notes */}
        <div className="flex-1 min-w-0 space-y-6">

          {/* Activity timeline */}
          <section className="bg-white rounded-xl border border-gray-100 shadow-sm px-6 py-5">
            {/*
              ActivityTimeline is a 'use client' component that expects an
              onAdd callback. For the server page we pass a no-op; the full
              interactive flow would use a client wrapper. A future iteration
              can extract a DealActivitySection client component.
            */}
            <ActivityTimeline
              activities={activities}
              onAdd={() => {}}
            />
          </section>

          {/* Tasks */}
          <section
            className="bg-white rounded-xl border border-gray-100 shadow-sm px-6 py-5"
            aria-label="Tasks"
          >
            <div className="flex items-center justify-between mb-5">
              <SectionHeading>Tasks</SectionHeading>
              <span className="text-xs text-gray-400 tabular-nums">
                {tasks.filter((t) => t.status !== 'COMPLETED' && t.status !== 'CANCELLED').length} open
              </span>
            </div>

            {tasks.length === 0 ? (
              <EmptyPlaceholder message="No tasks linked to this deal." />
            ) : (
              <ul className="space-y-2" aria-label="Task list">
                {tasks.map((task) => {
                  const done = task.status === 'COMPLETED' || task.status === 'CANCELLED'
                  const overdue =
                    !done &&
                    task.dueDate &&
                    new Date(task.dueDate) < new Date()

                  return (
                    <li
                      key={task.id}
                      className={cn(
                        'flex items-start gap-3 px-3.5 py-3 rounded-lg border transition-colors duration-150',
                        done
                          ? 'border-gray-100 bg-gray-50/60'
                          : 'border-gray-100 bg-white hover:border-gray-200'
                      )}
                    >
                      {/* Status dot */}
                      <span
                        aria-hidden="true"
                        className={cn(
                          'mt-1.5 shrink-0 w-2 h-2 rounded-full',
                          task.status === 'COMPLETED'
                            ? 'bg-emerald-500'
                            : task.status === 'CANCELLED'
                              ? 'bg-gray-300'
                              : task.status === 'IN_PROGRESS'
                                ? 'bg-blue-500'
                                : 'bg-amber-400'
                        )}
                      />

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <p
                          className={cn(
                            'text-sm font-medium leading-snug',
                            done ? 'line-through text-gray-400' : 'text-gray-900'
                          )}
                        >
                          {task.title}
                        </p>

                        {task.dueDate && (
                          <p
                            className={cn(
                              'text-xs mt-0.5',
                              overdue ? 'text-red-600 font-medium' : 'text-gray-400'
                            )}
                          >
                            Due {formatDate(task.dueDate)}
                            {overdue && ' — overdue'}
                          </p>
                        )}
                      </div>

                      {/* Priority pill */}
                      <span
                        className={cn(
                          'shrink-0 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium',
                          task.priority === 'URGENT'
                            ? 'bg-red-50 text-red-700'
                            : task.priority === 'HIGH'
                              ? 'bg-orange-50 text-orange-700'
                              : task.priority === 'MEDIUM'
                                ? 'bg-blue-50 text-blue-700'
                                : 'bg-gray-100 text-gray-500'
                        )}
                      >
                        {task.priority.charAt(0) + task.priority.slice(1).toLowerCase()}
                      </span>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>

          {/* Notes */}
          <section
            className="bg-white rounded-xl border border-gray-100 shadow-sm px-6 py-5"
            aria-label="Notes"
          >
            {/*
              NotesList is a 'use client' component. In a full implementation
              a DealNotesSection client wrapper would manage optimistic state.
              We pass no-op handlers here — the server renders existing notes,
              and a client boundary would enable add/delete.
            */}
            <NotesList
              notes={notes}
              onAdd={async () => {}}
              onDelete={async () => {}}
            />
          </section>
        </div>

        {/* Right column (1/3): contact, company, documents */}
        <div className="w-72 xl:w-80 shrink-0 space-y-4">

          {/* Deal metadata */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm px-5 py-4">
            <SectionHeading>Details</SectionHeading>
            <div className="space-y-0">
              <MetaRow
                icon={DollarSign}
                label="Value"
                value={
                  <span className="text-indigo-600 font-semibold tabular-nums">
                    {formatCurrency(deal.value)}
                  </span>
                }
              />
              <MetaRow
                icon={TrendingUp}
                label="Stage"
                value={
                  <span
                    className={cn(
                      'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold',
                      stageCfg.badgeClass
                    )}
                  >
                    {stageCfg.label}
                  </span>
                }
              />
              {deal.closeDate && (
                <MetaRow
                  icon={CalendarDays}
                  label="Close date"
                  value={formatDate(deal.closeDate)}
                />
              )}
              <MetaRow
                icon={User}
                label="Owner"
                value={
                  <span className="inline-flex items-center gap-2">
                    <Avatar name={deal.owner.name} size="sm" />
                    {deal.owner.name}
                  </span>
                }
              />
            </div>
          </div>

          {/* Contact card */}
          {deal.contact ? (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm px-5 py-4">
              <SectionHeading>Contact</SectionHeading>
              <Link
                href={`/contacts/${deal.contact.id}`}
                className="group flex items-start gap-3 rounded-lg p-2 -mx-2 hover:bg-gray-50 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                <Avatar name={contactName!} size="lg" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-gray-900 leading-tight group-hover:text-indigo-700 transition-colors">
                    {contactName}
                  </p>
                  {deal.contact.position && (
                    <p className="text-xs text-gray-500 mt-0.5">{deal.contact.position}</p>
                  )}
                  {deal.contact.email && (
                    <p className="text-xs text-gray-400 mt-1 truncate">{deal.contact.email}</p>
                  )}
                </div>
              </Link>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm px-5 py-4">
              <SectionHeading>Contact</SectionHeading>
              <EmptyPlaceholder message="No contact linked." />
            </div>
          )}

          {/* Company card */}
          {deal.company ? (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm px-5 py-4">
              <SectionHeading>Company</SectionHeading>
              <Link
                href={`/companies/${deal.company.id}`}
                className="group flex items-start gap-3 rounded-lg p-2 -mx-2 hover:bg-gray-50 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center shrink-0">
                  <Building2 size={18} className="text-indigo-500" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-gray-900 leading-tight group-hover:text-indigo-700 transition-colors">
                    {deal.company.name}
                  </p>
                  {deal.company.industry && (
                    <p className="text-xs text-gray-500 mt-0.5">{deal.company.industry}</p>
                  )}
                  {deal.company.website && (
                    <p className="text-xs text-gray-400 mt-1 truncate">{deal.company.website}</p>
                  )}
                </div>
              </Link>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm px-5 py-4">
              <SectionHeading>Company</SectionHeading>
              <EmptyPlaceholder message="No company linked." />
            </div>
          )}

          {/* Documents */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm px-5 py-4">
            <div className="flex items-center justify-between mb-4">
              <SectionHeading>Documents</SectionHeading>
              {documents.length > 0 && (
                <span className="text-xs text-gray-400 tabular-nums">
                  {documents.length}
                </span>
              )}
            </div>

            {documents.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-6 rounded-xl border border-dashed border-gray-200 gap-2">
                <FileText size={20} className="text-gray-300" aria-hidden="true" />
                <p className="text-xs text-gray-400">No documents attached.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {(documents as Parameters<typeof DocumentCard>[0]['document'][]).map((doc) => (
                  <DocumentCard key={(doc as { id: string }).id} document={doc} />
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  )
}
