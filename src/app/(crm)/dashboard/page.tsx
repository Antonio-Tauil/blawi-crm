import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import Link from 'next/link'
import {
  Users,
  TrendingUp,
  DollarSign,
  CheckSquare,
  ArrowRight,
  Clock,
} from 'lucide-react'
import prisma from '@/lib/db'
import { verifyToken } from '@/lib/auth'
import { formatCurrency, formatDate } from '@/lib/utils'
import StatsCard from '@/components/layout/StatsCard'
import { DealsChart, ContactsChart } from '@/components/dashboard/Charts'
import { Badge } from '@/components/ui/Badge'
import { Avatar } from '@/components/ui/Avatar'
import type { DealStage, ContactStatus } from '@/types'

export const metadata: Metadata = { title: 'Dashboard' }

// ─── Stage → Badge colour mapping ────────────────────────────────────────────

const STAGE_BADGE: Record<DealStage, { color: 'yellow' | 'blue' | 'purple' | 'orange' | 'green' | 'red'; label: string }> = {
  LEAD:        { color: 'yellow',  label: 'Lead' },
  QUALIFIED:   { color: 'blue',    label: 'Qualified' },
  PROPOSAL:    { color: 'purple',  label: 'Proposal' },
  NEGOTIATION: { color: 'orange',  label: 'Negotiation' },
  WON:         { color: 'green',   label: 'Won' },
  LOST:        { color: 'red',     label: 'Lost' },
}

const STATUS_BADGE: Record<ContactStatus, { color: 'yellow' | 'green' | 'gray' | 'blue'; label: string }> = {
  LEAD:     { color: 'yellow', label: 'Lead' },
  ACTIVE:   { color: 'green',  label: 'Active' },
  INACTIVE: { color: 'gray',   label: 'Inactive' },
  CUSTOMER: { color: 'blue',   label: 'Customer' },
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function DashboardPage() {
  // Resolve current user from the auth cookie (best-effort — display only)
  const cookieStore = await cookies()
  const token = cookieStore.get('token')?.value ?? ''
  const authUser = token ? await verifyToken(token) : null

  // Parallel data fetches directly against the DB
  const [
    totalContacts,
    totalDeals,
    wonDealsAgg,
    openTasksCount,
    recentContacts,
    recentDeals,
    dealsByStageRaw,
    contactsByStatusRaw,
  ] = await Promise.all([
    prisma.contact.count(),
    prisma.deal.count(),
    prisma.deal.aggregate({
      where: { stage: 'WON' },
      _sum: { value: true },
    }),
    prisma.task.count({ where: { status: { in: ['PENDING', 'IN_PROGRESS'] } } }),
    prisma.contact.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        status: true,
        createdAt: true,
        company: { select: { name: true } },
      },
    }),
    prisma.deal.findMany({
      orderBy: { createdAt: 'desc' },
      take: 6,
      select: {
        id: true,
        title: true,
        value: true,
        stage: true,
        probability: true,
        createdAt: true,
        contact: { select: { firstName: true, lastName: true } },
        company: { select: { name: true } },
      },
    }),
    prisma.deal.groupBy({ by: ['stage'], _count: { id: true }, _sum: { value: true } }),
    prisma.contact.groupBy({ by: ['status'], _count: { id: true } }),
  ])

  const totalRevenue = wonDealsAgg._sum.value ?? 0

  // Shape data for charts
  const dealsChartData = dealsByStageRaw.map((row: typeof dealsByStageRaw[number]) => ({
    stage: row.stage as DealStage,
    count: row._count.id,
    value: (row._sum as { value: number | null }).value ?? 0,
  }))

  const contactsChartData = contactsByStatusRaw.map((row: typeof contactsByStatusRaw[number]) => ({
    status: row.status as ContactStatus,
    count: row._count.id,
  }))

  // Greeting
  const hour = new Date().getHours()
  const greeting =
    hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  const displayName = authUser?.name?.split(' ')[0] ?? 'there'

  return (
    <div className="space-y-6">

      {/* ── Page heading ─────────────────────────────────────────────────── */}
      <div className="flex items-end justify-between">
        <div>
          <p
            className="text-sm text-gray-500 mb-1"
            style={{ fontVariantNumeric: 'tabular-nums' }}
          >
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
          <h2
            className="font-bold text-gray-900 leading-tight"
            style={{ fontSize: '1.625rem', letterSpacing: '-0.025em' }}
          >
            {greeting}, {displayName}.
          </h2>
        </div>
        <Link
          href="/deals"
          className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
          style={{ background: 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)' }}
        >
          New deal
          <ArrowRight size={14} strokeWidth={2.25} />
        </Link>
      </div>

      {/* ── Stats row ────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatsCard
          title="Total contacts"
          value={totalContacts.toLocaleString()}
          icon={<Users size={18} strokeWidth={1.75} />}
          color="#4f46e5"
        />
        <StatsCard
          title="Total deals"
          value={totalDeals.toLocaleString()}
          icon={<TrendingUp size={18} strokeWidth={1.75} />}
          color="#0ea5e9"
        />
        <StatsCard
          title="Won revenue"
          value={formatCurrency(totalRevenue)}
          icon={<DollarSign size={18} strokeWidth={1.75} />}
          color="#16a34a"
        />
        <StatsCard
          title="Open tasks"
          value={openTasksCount.toLocaleString()}
          icon={<CheckSquare size={18} strokeWidth={1.75} />}
          color="#f97316"
        />
      </div>

      {/* ── Charts row ───────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Deals by stage — takes 2 columns */}
        <section
          className="bg-white rounded-xl border border-gray-100 p-5 lg:col-span-2"
          style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)' }}
          aria-label="Deals by stage"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-gray-900">Pipeline overview</h3>
            <Link
              href="/deals"
              className="text-xs text-indigo-600 hover:text-indigo-700 font-medium transition-colors"
            >
              View kanban
            </Link>
          </div>
          {dealsChartData.length > 0 ? (
            <DealsChart data={dealsChartData} />
          ) : (
            <div className="flex flex-col items-center justify-center h-48 text-center">
              <TrendingUp size={32} className="text-gray-200 mb-2" />
              <p className="text-sm text-gray-400">No deals yet</p>
              <Link href="/deals" className="mt-2 text-xs text-indigo-600 hover:underline">
                Add your first deal
              </Link>
            </div>
          )}
        </section>

        {/* Contacts by status — 1 column */}
        <section
          className="bg-white rounded-xl border border-gray-100 p-5"
          style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)' }}
          aria-label="Contacts by status"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-gray-900">Contact mix</h3>
            <Link
              href="/contacts"
              className="text-xs text-indigo-600 hover:text-indigo-700 font-medium transition-colors"
            >
              All contacts
            </Link>
          </div>
          {contactsChartData.some((d: { count: number }) => d.count > 0) ? (
            <ContactsChart data={contactsChartData} />
          ) : (
            <div className="flex flex-col items-center justify-center h-48 text-center">
              <Users size={32} className="text-gray-200 mb-2" />
              <p className="text-sm text-gray-400">No contacts yet</p>
              <Link href="/contacts/new" className="mt-2 text-xs text-indigo-600 hover:underline">
                Add your first contact
              </Link>
            </div>
          )}
        </section>
      </div>

      {/* ── Bottom split: recent deals + recent contacts ──────────────────── */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">

        {/* Recent deals */}
        <section
          className="bg-white rounded-xl border border-gray-100 p-5"
          style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)' }}
          aria-label="Recent deals"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-gray-900">Recent deals</h3>
            <Link
              href="/deals"
              className="text-xs text-indigo-600 hover:text-indigo-700 font-medium transition-colors"
            >
              View all
            </Link>
          </div>

          {recentDeals.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <TrendingUp size={28} className="text-gray-200 mb-2" />
              <p className="text-sm text-gray-400">No deals yet — add one to get started.</p>
            </div>
          ) : (
            <ul className="divide-y divide-gray-50" role="list">
              {recentDeals.map((deal: typeof recentDeals[number]) => {
                const stageCfg = STAGE_BADGE[deal.stage as DealStage]
                const contactName = deal.contact
                  ? `${deal.contact.firstName} ${deal.contact.lastName}`
                  : deal.company?.name ?? '—'
                return (
                  <li key={deal.id}>
                    <Link
                      href={`/deals/${deal.id}`}
                      className="group flex items-center gap-3 py-3 rounded-lg px-1 -mx-1 transition-colors hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                    >
                      {/* Stage indicator dot */}
                      <span
                        aria-hidden="true"
                        className="shrink-0 w-2 h-2 rounded-full"
                        style={{
                          background:
                            stageCfg.color === 'yellow'  ? '#eab308' :
                            stageCfg.color === 'blue'    ? '#3b82f6' :
                            stageCfg.color === 'purple'  ? '#a855f7' :
                            stageCfg.color === 'orange'  ? '#f97316' :
                            stageCfg.color === 'green'   ? '#22c55e' :
                            '#ef4444',
                        }}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate leading-snug group-hover:text-indigo-600 transition-colors">
                          {deal.title}
                        </p>
                        <p className="text-xs text-gray-400 truncate mt-0.5">{contactName}</p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p
                          className="text-sm font-semibold text-gray-900 tabular-nums"
                          style={{ letterSpacing: '-0.01em' }}
                        >
                          {formatCurrency(deal.value)}
                        </p>
                        <Badge color={stageCfg.color} size="sm" className="mt-0.5">
                          {stageCfg.label}
                        </Badge>
                      </div>
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        {/* Recent contacts */}
        <section
          className="bg-white rounded-xl border border-gray-100 p-5"
          style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)' }}
          aria-label="Recent contacts"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-gray-900">Recent contacts</h3>
            <Link
              href="/contacts"
              className="text-xs text-indigo-600 hover:text-indigo-700 font-medium transition-colors"
            >
              View all
            </Link>
          </div>

          {recentContacts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <Users size={28} className="text-gray-200 mb-2" />
              <p className="text-sm text-gray-400">No contacts yet — add one to get started.</p>
            </div>
          ) : (
            <ul className="divide-y divide-gray-50" role="list">
              {recentContacts.map((contact: typeof recentContacts[number]) => {
                const fullName = `${contact.firstName} ${contact.lastName}`
                const statusCfg = STATUS_BADGE[contact.status as ContactStatus]
                return (
                  <li key={contact.id}>
                    <Link
                      href={`/contacts/${contact.id}`}
                      className="group flex items-center gap-3 py-3 rounded-lg px-1 -mx-1 transition-colors hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                    >
                      <Avatar name={fullName} size="md" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate leading-snug group-hover:text-indigo-600 transition-colors">
                          {fullName}
                        </p>
                        <p className="text-xs text-gray-400 truncate mt-0.5">
                          {contact.company?.name ?? contact.email ?? '—'}
                        </p>
                      </div>
                      <div className="shrink-0 flex flex-col items-end gap-1">
                        <Badge color={statusCfg.color} size="sm">
                          {statusCfg.label}
                        </Badge>
                        <span
                          className="inline-flex items-center gap-1 text-gray-400"
                          style={{ fontSize: '0.6875rem' }}
                        >
                          <Clock size={10} strokeWidth={1.75} aria-hidden="true" />
                          {formatDate(contact.createdAt, 'short')}
                        </span>
                      </div>
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

      </div>
    </div>
  )
}
