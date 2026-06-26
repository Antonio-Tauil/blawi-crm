import Link from 'next/link'
import { redirect } from 'next/navigation'
import prisma from '@/lib/db'
import PageHeader from '@/components/layout/PageHeader'
import CompanyCard from '@/components/companies/CompanyCard'
import { EmptyState } from '@/components/ui/EmptyState'
import type { CompanyWithRelations } from '@/types'

const PAGE_SIZE = 18

interface SearchParams {
  search?: string
  page?: string
  industry?: string
}

export default async function CompaniesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const { search = '', page: pageStr = '1', industry = '' } = await searchParams
  const page = Math.max(1, parseInt(pageStr, 10))
  const skip = (page - 1) * PAGE_SIZE

  const where = {
    ...(search
      ? { name: { contains: search, mode: 'insensitive' as const } }
      : {}),
    ...(industry ? { industry } : {}),
  }

  const [companies, total] = await Promise.all([
    prisma.company.findMany({
      where,
      skip,
      take: PAGE_SIZE,
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { contacts: true, deals: true, notes: true } },
      },
    }),
    prisma.company.count({ where }),
  ])

  // Collect distinct industries for the filter pill row
  const allIndustries = await prisma.company.findMany({
    select: { industry: true },
    distinct: ['industry'],
    where: { industry: { not: null } },
    orderBy: { industry: 'asc' },
  })
  const industryOptions = allIndustries
    .map((c) => c.industry)
    .filter(Boolean) as string[]

  const totalPages = Math.ceil(total / PAGE_SIZE)

  return (
    <div className="min-h-full bg-gray-50 px-6 py-6">
      {/* ── Header ── */}
      <PageHeader
        title="Companies"
        description={`${total} ${total === 1 ? 'company' : 'companies'} in your CRM`}
        action={
          <Link
            href="/companies/new"
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition-colors duration-100 hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
          >
            <PlusIcon />
            New company
          </Link>
        }
      />

      {/* ── Search + filters ── */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchBar defaultValue={search} />
        {industryOptions.length > 0 && (
          <IndustryFilter options={industryOptions} active={industry} search={search} />
        )}
      </div>

      {/* ── Grid ── */}
      {companies.length === 0 ? (
        <EmptyState
          icon={<BuildingIcon />}
          title={search || industry ? 'No companies match your filters' : 'No companies yet'}
          description={
            search || industry
              ? 'Try adjusting your search or clearing the filter.'
              : 'Add your first company to start tracking accounts.'
          }
          action={
            !search && !industry ? (
              <Link
                href="/companies/new"
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
              >
                <PlusIcon />
                Add company
              </Link>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(companies as CompanyWithRelations[]).map((company) => (
            <CompanyCard key={company.id} company={company} />
          ))}
        </div>
      )}

      {/* ── Pagination ── */}
      {totalPages > 1 && (
        <Pagination
          page={page}
          totalPages={totalPages}
          search={search}
          industry={industry}
        />
      )}
    </div>
  )
}

/* ─── Search bar ─────────────────────────────────────────────────────────── */

function SearchBar({ defaultValue }: { defaultValue: string }) {
  return (
    <form method="GET" role="search" className="relative w-full max-w-sm">
      <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-gray-400">
        <SearchIcon />
      </span>
      <input
        type="search"
        name="search"
        defaultValue={defaultValue}
        placeholder="Search companies…"
        autoComplete="off"
        className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-9 pr-4 text-sm text-gray-900 placeholder-gray-400 transition-colors hover:border-gray-300 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
      />
    </form>
  )
}

/* ─── Industry filter pills ──────────────────────────────────────────────── */

function IndustryFilter({
  options,
  active,
  search,
}: {
  options: string[]
  active: string
  search: string
}) {
  function href(industry: string) {
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    if (industry) params.set('industry', industry)
    return `/companies?${params.toString()}`
  }

  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by industry">
      <Link
        href={href('')}
        className={[
          'rounded-full px-3 py-1 text-xs font-medium transition-colors',
          !active
            ? 'bg-indigo-600 text-white'
            : 'bg-white border border-gray-200 text-gray-600 hover:border-gray-300 hover:text-gray-900',
        ].join(' ')}
      >
        All
      </Link>
      {options.map((industry) => (
        <Link
          key={industry}
          href={href(industry)}
          className={[
            'rounded-full px-3 py-1 text-xs font-medium transition-colors',
            active === industry
              ? 'bg-indigo-600 text-white'
              : 'bg-white border border-gray-200 text-gray-600 hover:border-gray-300 hover:text-gray-900',
          ].join(' ')}
        >
          {industry}
        </Link>
      ))}
    </div>
  )
}

/* ─── Pagination ─────────────────────────────────────────────────────────── */

function Pagination({
  page,
  totalPages,
  search,
  industry,
}: {
  page: number
  totalPages: number
  search: string
  industry: string
}) {
  function pageHref(p: number) {
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    if (industry) params.set('industry', industry)
    params.set('page', String(p))
    return `/companies?${params.toString()}`
  }

  const pages: (number | '…')[] = []
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || Math.abs(i - page) <= 1) {
      pages.push(i)
    } else if (pages[pages.length - 1] !== '…') {
      pages.push('…')
    }
  }

  return (
    <nav
      className="mt-8 flex items-center justify-center gap-1"
      aria-label="Pagination"
    >
      <PaginationLink href={pageHref(page - 1)} disabled={page === 1} aria-label="Previous page">
        <ChevronLeftIcon />
      </PaginationLink>

      {pages.map((p, i) =>
        p === '…' ? (
          <span key={`ellipsis-${i}`} className="px-2 text-sm text-gray-400 select-none">
            …
          </span>
        ) : (
          <PaginationLink
            key={p}
            href={pageHref(p)}
            active={p === page}
            aria-label={`Page ${p}`}
            aria-current={p === page ? 'page' : undefined}
          >
            {p}
          </PaginationLink>
        )
      )}

      <PaginationLink href={pageHref(page + 1)} disabled={page === totalPages} aria-label="Next page">
        <ChevronRightIcon />
      </PaginationLink>
    </nav>
  )
}

function PaginationLink({
  href,
  active,
  disabled,
  children,
  'aria-label': ariaLabel,
  'aria-current': ariaCurrent,
}: {
  href: string
  active?: boolean
  disabled?: boolean
  children: React.ReactNode
  'aria-label'?: string
  'aria-current'?: 'page' | undefined
}) {
  if (disabled) {
    return (
      <span
        aria-disabled="true"
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-sm text-gray-300 cursor-not-allowed"
        aria-label={ariaLabel}
      >
        {children}
      </span>
    )
  }
  return (
    <Link
      href={href}
      aria-label={ariaLabel}
      aria-current={ariaCurrent}
      className={[
        'inline-flex h-9 w-9 items-center justify-center rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500',
        active
          ? 'bg-indigo-600 text-white'
          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900',
      ].join(' ')}
    >
      {children}
    </Link>
  )
}

/* ─── Icons ──────────────────────────────────────────────────────────────── */

function PlusIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M8 3v10M3 8h10" />
    </svg>
  )
}

function SearchIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="6.5" cy="6.5" r="4" />
      <path d="M11 11l2.5 2.5" />
    </svg>
  )
}

function BuildingIcon() {
  return (
    <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M8 21V11h3v10M13 21V11h3v10M3 9h18" />
    </svg>
  )
}

function ChevronLeftIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10 12 6 8l4-4" />
    </svg>
  )
}

function ChevronRightIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 12l4-4-4-4" />
    </svg>
  )
}
