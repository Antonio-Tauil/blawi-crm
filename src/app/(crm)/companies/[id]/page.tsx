import { notFound } from 'next/navigation'
import Link from 'next/link'
import prisma from '@/lib/db'
import { cn, formatCurrency, formatDate, getStatusColor, getDealStageColor } from '@/lib/utils'
import NotesList from '@/components/notes/NotesList'
import type { ContactSummary, DealSummary, Note } from '@/types'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function CompanyDetailPage({ params }: PageProps) {
  const { id } = await params

  const company = await prisma.company.findUnique({
    where: { id },
    include: {
      contacts: {
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
          status: true,
          position: true,
        },
      },
      deals: {
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          title: true,
          value: true,
          stage: true,
          probability: true,
          closeDate: true,
        },
      },
      documents: {
        include: { document: true },
        orderBy: { document: { createdAt: 'desc' } },
      },
      notes: {
        orderBy: { createdAt: 'desc' },
      },
      _count: {
        select: {
          contacts: true,
          deals: true,
          documents: true,
          notes: true,
        },
      },
    },
  })

  if (!company) notFound()

  const totalDealValue = (company.deals as DealSummary[]).reduce(
    (sum, d) => sum + d.value,
    0
  )
  const wonDeals = (company.deals as DealSummary[]).filter(
    (d) => d.stage === 'WON'
  )
  const wonValue = wonDeals.reduce((sum, d) => sum + d.value, 0)

  return (
    <div className="min-h-full bg-gray-50">
      {/* ── Hero / header ─────────────────────────────────────────────────── */}
      <div className="border-b border-gray-100 bg-white px-6 py-6">
        {/* Breadcrumb */}
        <nav className="mb-4 flex items-center gap-2 text-sm text-gray-500" aria-label="Breadcrumb">
          <Link href="/companies" className="transition-colors hover:text-gray-900 focus-visible:outline-none focus-visible:underline">
            Companies
          </Link>
          <ChevronRightIcon />
          <span className="truncate text-gray-900 font-medium">{company.name}</span>
        </nav>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            {/* Company avatar / monogram */}
            <div
              aria-hidden="true"
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700"
              style={{ fontSize: '1.125rem', fontWeight: 700, letterSpacing: '-0.02em' }}
            >
              {company.name.slice(0, 2).toUpperCase()}
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1
                  className="font-semibold text-gray-900 leading-tight"
                  style={{ fontSize: '1.5rem', letterSpacing: '-0.025em' }}
                >
                  {company.name}
                </h1>
                {company.size && (
                  <SizeBadge size={company.size} />
                )}
                {company.industry && (
                  <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600">
                    {company.industry}
                  </span>
                )}
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-gray-500">
                {company.website && (
                  <a
                    href={company.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-indigo-600 hover:text-indigo-700 hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-500 rounded"
                  >
                    <LinkIcon />
                    {company.website.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                  </a>
                )}
                {company.email && (
                  <a
                    href={`mailto:${company.email}`}
                    className="inline-flex items-center gap-1.5 hover:text-gray-900 hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-500 rounded"
                  >
                    <MailIcon />
                    {company.email}
                  </a>
                )}
                {company.phone && (
                  <span className="inline-flex items-center gap-1.5">
                    <PhoneIcon />
                    {company.phone}
                  </span>
                )}
                {company.address && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPinIcon />
                    {company.address}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Edit button */}
          <div className="shrink-0">
            <Link
              href={`/companies/${id}/edit`}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 hover:border-gray-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
            >
              <EditIcon />
              Edit
            </Link>
          </div>
        </div>

        {/* Stat strip */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatPill label="Contacts" value={company._count?.contacts ?? 0} />
          <StatPill label="Deals" value={company._count?.deals ?? 0} />
          <StatPill label="Pipeline value" value={formatCurrency(totalDealValue)} />
          <StatPill label="Won value" value={formatCurrency(wonValue)} accent />
        </div>
      </div>

      {/* ── Body ─────────────────────────────────────────────────────────── */}
      <div className="px-6 py-6">
        <div className="mx-auto grid max-w-none gap-6 lg:grid-cols-3">
          {/* Left column — contacts + deals */}
          <div className="space-y-6 lg:col-span-2">
            {/* Contacts */}
            <Section
              title="Contacts"
              count={company._count?.contacts ?? 0}
              action={
                <Link
                  href={`/contacts/new?companyId=${id}`}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700 focus-visible:outline-none focus-visible:underline"
                >
                  <SmallPlusIcon />
                  Add contact
                </Link>
              }
            >
              {company.contacts.length === 0 ? (
                <SectionEmpty
                  icon={<PersonIcon />}
                  text="No contacts linked to this company."
                />
              ) : (
                <ul className="divide-y divide-gray-50">
                  {(company.contacts as ContactSummary[]).map((contact) => (
                    <li key={contact.id}>
                      <Link
                        href={`/contacts/${contact.id}`}
                        className="flex items-center gap-3 rounded-lg px-1 py-3 transition-colors hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-inset"
                      >
                        <div
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-700"
                          aria-hidden="true"
                        >
                          {`${contact.firstName[0] ?? ''}${contact.lastName[0] ?? ''}`.toUpperCase()}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {contact.firstName} {contact.lastName}
                          </p>
                          {contact.position && (
                            <p className="text-xs text-gray-500 truncate">{contact.position}</p>
                          )}
                        </div>
                        <span
                          className={cn(
                            'shrink-0 rounded-full px-2 py-0.5 text-xs font-medium',
                            getStatusColor(contact.status)
                          )}
                        >
                          {contact.status.charAt(0) + contact.status.slice(1).toLowerCase()}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Section>

            {/* Deals */}
            <Section
              title="Deals"
              count={company._count?.deals ?? 0}
              action={
                <Link
                  href={`/deals?companyId=${id}`}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700 focus-visible:outline-none focus-visible:underline"
                >
                  View all
                </Link>
              }
            >
              {company.deals.length === 0 ? (
                <SectionEmpty
                  icon={<BriefcaseIcon />}
                  text="No deals linked to this company."
                />
              ) : (
                <ul className="space-y-2">
                  {(company.deals as DealSummary[]).map((deal) => (
                    <li key={deal.id}>
                      <Link
                        href={`/deals/${deal.id}`}
                        className="flex items-center justify-between gap-3 rounded-lg border border-gray-100 bg-white px-4 py-3 transition-all hover:border-gray-200 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {deal.title}
                          </p>
                          {deal.closeDate && (
                            <p className="text-xs text-gray-500 mt-0.5">
                              Closes {formatDate(deal.closeDate)}
                            </p>
                          )}
                        </div>
                        <div className="shrink-0 flex items-center gap-2">
                          <span className="text-sm font-semibold text-gray-900">
                            {formatCurrency(deal.value)}
                          </span>
                          <span
                            className={cn(
                              'rounded-full px-2 py-0.5 text-xs font-medium',
                              getDealStageColor(deal.stage)
                            )}
                          >
                            {deal.stage.charAt(0) + deal.stage.slice(1).toLowerCase()}
                          </span>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Section>

            {/* Documents */}
            <Section
              title="Documents"
              count={company._count?.documents ?? 0}
              action={
                <Link
                  href="/documents"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700 focus-visible:outline-none focus-visible:underline"
                >
                  View all
                </Link>
              }
            >
              {company.documents.length === 0 ? (
                <SectionEmpty
                  icon={<FileIcon />}
                  text="No documents attached to this company."
                />
              ) : (
                <ul className="space-y-2">
                  {company.documents.map(({ document: doc }) => (
                    <li key={doc.id}>
                      <Link
                        href={`/documents/${doc.id}`}
                        className="flex items-center gap-3 rounded-lg border border-gray-100 bg-white px-4 py-3 transition-all hover:border-gray-200 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-indigo-50" aria-hidden="true">
                          <FileIcon small />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-gray-900 truncate">{doc.name}</p>
                          <p className="text-xs text-gray-500 mt-0.5">
                            {doc.category} · {formatDate(doc.createdAt)}
                          </p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Section>
          </div>

          {/* Right column — notes */}
          <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm self-start">
            <CompanyNotesPanel companyId={id} notes={company.notes as Note[]} />
          </div>
        </div>
      </div>
    </div>
  )
}

/* ─── Notes panel (client island) ─────────────────────────────────────────── */

import CompanyNotesPanel from './CompanyNotesPanel'

/* ─── Shared sub-components ──────────────────────────────────────────────── */

function StatPill({
  label,
  value,
  accent,
}: {
  label: string
  value: number | string
  accent?: boolean
}) {
  return (
    <div
      className={cn(
        'rounded-lg border px-4 py-3',
        accent
          ? 'border-indigo-100 bg-indigo-50'
          : 'border-gray-100 bg-gray-50'
      )}
    >
      <p className={cn('text-xs font-medium', accent ? 'text-indigo-500' : 'text-gray-500')}>
        {label}
      </p>
      <p
        className={cn(
          'mt-0.5 font-semibold leading-tight',
          accent ? 'text-indigo-700' : 'text-gray-900',
          typeof value === 'string' ? 'text-base' : 'text-xl'
        )}
        style={{ letterSpacing: '-0.02em' }}
      >
        {value}
      </p>
    </div>
  )
}

function Section({
  title,
  count,
  action,
  children,
}: {
  title: string
  count: number
  action?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-gray-900">{title}</h2>
          <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-500 tabular-nums">
            {count}
          </span>
        </div>
        {action}
      </div>
      {children}
    </div>
  )
}

function SectionEmpty({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-8 text-center">
      <span className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-400">
        {icon}
      </span>
      <p className="text-sm text-gray-500">{text}</p>
    </div>
  )
}

function SizeBadge({ size }: { size: string }) {
  const colors: Record<string, string> = {
    STARTUP: 'bg-violet-100 text-violet-700',
    SMALL: 'bg-sky-100 text-sky-700',
    MEDIUM: 'bg-amber-100 text-amber-700',
    LARGE: 'bg-orange-100 text-orange-700',
    ENTERPRISE: 'bg-emerald-100 text-emerald-700',
  }
  return (
    <span
      className={cn(
        'rounded-full px-2.5 py-0.5 text-xs font-medium uppercase tracking-wide',
        colors[size] ?? 'bg-gray-100 text-gray-600'
      )}
    >
      {size.charAt(0) + size.slice(1).toLowerCase()}
    </span>
  )
}

/* ─── Icons ──────────────────────────────────────────────────────────────── */

function ChevronRightIcon() {
  return (
    <svg className="h-3.5 w-3.5 text-gray-300" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 12l4-4-4-4" />
    </svg>
  )
}

function EditIcon() {
  return (
    <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 2.5a1.5 1.5 0 0 1 2.5 1.5l-8.5 8.5-3 .5.5-3L11 2.5Z" />
    </svg>
  )
}

function LinkIcon() {
  return (
    <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6.5 9.5a3.5 3.5 0 0 0 5 0l2-2a3.5 3.5 0 0 0-5-5L7 4" />
      <path d="M9.5 6.5a3.5 3.5 0 0 0-5 0l-2 2a3.5 3.5 0 0 0 5 5L9 12" />
    </svg>
  )
}

function MailIcon() {
  return (
    <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <rect x="1.5" y="3.5" width="13" height="9" rx="1.5" />
      <path d="M1.5 5.5 8 9.5l6.5-4" />
    </svg>
  )
}

function PhoneIcon() {
  return (
    <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 2.5a1 1 0 0 1 1-.5h1.5l1 2.5-1.5 1a7 7 0 0 0 3 3l1-1.5 2.5 1V10a1 1 0 0 1-.5 1C5.5 11 3 7 3 3.5v-1Z" />
    </svg>
  )
}

function MapPinIcon() {
  return (
    <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 1.5a4 4 0 0 1 4 4c0 3-4 9-4 9S4 8.5 4 5.5a4 4 0 0 1 4-4Z" />
      <circle cx="8" cy="5.5" r="1.25" />
    </svg>
  )
}

function PersonIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="10" cy="6" r="3" />
      <path d="M3 18c0-4 3-7 7-7s7 3 7 7" />
    </svg>
  )
}

function BriefcaseIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="7" width="16" height="12" rx="2" />
      <path d="M7 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M2 12h16" />
    </svg>
  )
}

function FileIcon({ small }: { small?: boolean }) {
  const cls = small ? 'h-4 w-4 text-indigo-500' : 'h-5 w-5'
  return (
    <svg className={cls} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 2H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7L11 2Z" />
      <path d="M11 2v5h5" />
    </svg>
  )
}

function SmallPlusIcon() {
  return (
    <svg className="h-3 w-3" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M6 2v8M2 6h8" />
    </svg>
  )
}
