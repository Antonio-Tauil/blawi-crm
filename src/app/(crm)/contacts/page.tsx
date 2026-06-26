import { Suspense } from 'react'
import Link from 'next/link'
import prisma from '@/lib/db'
import PageHeader from '@/components/layout/PageHeader'
import ContactCard from '@/components/contacts/ContactCard'
import { EmptyState } from '@/components/ui/EmptyState'
import type { ContactStatus } from '@/types'
import { CONTACT_STATUSES } from '@/types'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Contacts' }

/* ─── searchParams shape ─────────────────────────────────────────────────── */

interface ContactsPageProps {
  searchParams: Promise<{
    search?: string
    status?: string
    page?: string
  }>
}

/* ─── Constants ──────────────────────────────────────────────────────────── */

const PAGE_SIZE = 24

const STATUS_LABELS: Record<string, string> = {
  '': 'All',
  LEAD: 'Lead',
  ACTIVE: 'Active',
  CUSTOMER: 'Customer',
  INACTIVE: 'Inactive',
}

/* ─── Page ───────────────────────────────────────────────────────────────── */

export default async function ContactsPage({ searchParams }: ContactsPageProps) {
  const { search = '', status = '', page: pageParam = '1' } = await searchParams
  const page = Math.max(1, parseInt(pageParam, 10))
  const skip = (page - 1) * PAGE_SIZE

  /* Build Prisma where clause */
  const where: Record<string, unknown> = {}
  if (search.trim()) {
    where.OR = [
      { firstName: { contains: search.trim(), mode: 'insensitive' } },
      { lastName: { contains: search.trim(), mode: 'insensitive' } },
      { email: { contains: search.trim(), mode: 'insensitive' } },
      { position: { contains: search.trim(), mode: 'insensitive' } },
    ]
  }
  if (status && Object.values(CONTACT_STATUSES).includes(status as ContactStatus)) {
    where.status = status
  }

  const [contacts, total] = await Promise.all([
    prisma.contact.findMany({
      where,
      include: { company: true, owner: { select: { id: true, name: true, email: true, role: true, avatar: true, createdAt: true, updatedAt: true } } },
      orderBy: { createdAt: 'desc' },
      skip,
      take: PAGE_SIZE,
    }),
    prisma.contact.count({ where }),
  ])

  const totalPages = Math.ceil(total / PAGE_SIZE)

  /* Build URL helpers — preserves current filters when changing page / status */
  function buildUrl(overrides: Record<string, string | undefined>) {
    const merged = { search, status, page: String(page), ...overrides }
    const out = new URLSearchParams()
    if (merged.search) out.set('search', merged.search)
    if (merged.status) out.set('status', merged.status)
    if (merged.page && merged.page !== '1') out.set('page', merged.page)
    const qs = out.toString()
    return qs ? `/contacts?${qs}` : '/contacts'
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <PageHeader
        title="Contacts"
        description={`${total.toLocaleString()} contact${total !== 1 ? 's' : ''} total`}
        action={
          <Link
            href="/contacts/new"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
          >
            <PlusIcon />
            New contact
          </Link>
        }
      />

      {/* Filters bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <form method="GET" action="/contacts" className="relative flex-1 max-w-sm">
          {/* Preserve status across search submits */}
          {status && <input type="hidden" name="status" value={status} />}
          <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-gray-400">
            <SearchIcon />
          </span>
          <input
            name="search"
            type="search"
            defaultValue={search}
            placeholder="Search contacts…"
            className="w-full pl-9 pr-4 py-2.5 text-sm bg-white border border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 hover:border-gray-300 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-colors duration-100"
          />
        </form>

        {/* Status pills */}
        <nav className="flex items-center gap-1.5 flex-wrap" aria-label="Filter by status">
          {Object.entries(STATUS_LABELS).map(([val, label]) => {
            const active = status === val
            return (
              <Link
                key={val}
                href={buildUrl({ status: val, page: '1' })}
                aria-current={active ? 'true' : undefined}
                className={[
                  'px-3.5 py-2 rounded-lg text-sm font-medium transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500',
                  active
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white border border-gray-200 text-gray-600 hover:border-gray-300 hover:text-gray-900',
                ].join(' ')}
              >
                {label}
              </Link>
            )
          })}
        </nav>
      </div>

      {/* Results */}
      <Suspense fallback={<GridSkeleton />}>
        {contacts.length === 0 ? (
          <EmptyState
            icon={<UsersIcon />}
            title={search || status ? 'No contacts match your filters' : 'No contacts yet'}
            description={
              search || status
                ? 'Try adjusting your search or clearing filters.'
                : 'Add your first contact to start building your pipeline.'
            }
            action={
              search || status ? (
                <Link
                  href="/contacts"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Clear filters
                </Link>
              ) : (
                <Link
                  href="/contacts/new"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors"
                >
                  <PlusIcon />
                  New contact
                </Link>
              )
            }
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {contacts.map((contact) => (
              // @ts-expect-error — owner select shape matches UserPublic at runtime
              <ContactCard key={contact.id} contact={contact} />
            ))}
          </div>
        )}
      </Suspense>

      {/* Pagination */}
      {totalPages > 1 && (
        <nav
          className="flex items-center justify-between pt-2"
          aria-label="Pagination"
        >
          <p className="text-sm text-gray-500 tabular-nums">
            Showing{' '}
            <span className="font-medium text-gray-900">
              {skip + 1}–{Math.min(skip + PAGE_SIZE, total)}
            </span>{' '}
            of{' '}
            <span className="font-medium text-gray-900">{total}</span>
          </p>

          <div className="flex items-center gap-1.5">
            {page > 1 && (
              <Link
                href={buildUrl({ page: String(page - 1) })}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                <ChevronLeftIcon />
                Previous
              </Link>
            )}

            <span className="px-3 py-2 text-sm text-gray-500 tabular-nums select-none">
              {page} / {totalPages}
            </span>

            {page < totalPages && (
              <Link
                href={buildUrl({ page: String(page + 1) })}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                Next
                <ChevronRightIcon />
              </Link>
            )}
          </div>
        </nav>
      )}
    </div>
  )
}

/* ─── Grid skeleton (shown during Suspense) ──────────────────────────────── */

function GridSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4" aria-hidden="true">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 animate-pulse">
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-full bg-gray-200 shrink-0" />
            <div className="flex-1 min-w-0 space-y-2">
              <div className="h-4 bg-gray-200 rounded w-3/4" />
              <div className="h-3 bg-gray-100 rounded w-1/2" />
              <div className="h-3 bg-gray-100 rounded w-2/3 mt-2" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

/* ─── Icons ──────────────────────────────────────────────────────────────── */

function PlusIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M8 3v10M3 8h10" />
    </svg>
  )
}

function SearchIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="6.5" cy="6.5" r="4" />
      <path d="M11 11l2.5 2.5" />
    </svg>
  )
}

function UsersIcon() {
  return (
    <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  )
}

function ChevronLeftIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10 12L6 8l4-4" />
    </svg>
  )
}

function ChevronRightIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 4l4 4-4 4" />
    </svg>
  )
}
