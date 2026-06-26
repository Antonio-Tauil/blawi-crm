'use client'

import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import type { CompanyWithRelations } from '@/types'

interface CompanyCardProps {
  company: CompanyWithRelations
}

const INDUSTRY_COLORS: Record<string, string> = {
  Technology: 'bg-sky-100 text-sky-700',
  Finance: 'bg-emerald-100 text-emerald-700',
  Healthcare: 'bg-rose-100 text-rose-700',
  Retail: 'bg-amber-100 text-amber-700',
  Manufacturing: 'bg-orange-100 text-orange-700',
  Education: 'bg-violet-100 text-violet-700',
  Consulting: 'bg-indigo-100 text-indigo-700',
  Media: 'bg-pink-100 text-pink-700',
}

function industryColor(industry: string | null | undefined): string {
  if (!industry) return 'bg-gray-100 text-gray-600'
  return INDUSTRY_COLORS[industry] ?? 'bg-gray-100 text-gray-600'
}

export default function CompanyCard({ company }: CompanyCardProps) {
  const router = useRouter()

  const contactCount = company._count?.contacts ?? 0
  const dealCount = company._count?.deals ?? 0

  return (
    <button
      type="button"
      onClick={() => router.push(`/companies/${company.id}`)}
      className={cn(
        'w-full text-left bg-white rounded-xl border border-gray-100 shadow-sm p-5',
        'transition-all duration-150 ease-out',
        'hover:shadow-md hover:border-gray-200 hover:-translate-y-px',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2'
      )}
    >
      {/* Name + industry */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-gray-900 truncate leading-snug">
            {company.name}
          </h3>
          {company.size && (
            <p className="text-xs text-gray-400 mt-0.5 uppercase tracking-wide">
              {company.size.charAt(0) + company.size.slice(1).toLowerCase()}
            </p>
          )}
        </div>

        {company.industry && (
          <span
            className={cn(
              'flex-shrink-0 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium',
              industryColor(company.industry)
            )}
          >
            {company.industry}
          </span>
        )}
      </div>

      {/* Stats row */}
      <div className="flex items-center gap-4 mb-4">
        <Stat icon={<PersonIcon />} value={contactCount} label="contact" />
        <div className="w-px h-4 bg-gray-100" aria-hidden="true" />
        <Stat icon={<BriefcaseIcon />} value={dealCount} label="deal" />
      </div>

      {/* Website */}
      {company.website && (
        <a
          href={company.website}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className={cn(
            'inline-flex items-center gap-1.5 text-xs text-indigo-600',
            'hover:text-indigo-700 hover:underline',
            'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-500 rounded'
          )}
        >
          <LinkIcon />
          {company.website.replace(/^https?:\/\//, '').replace(/\/$/, '')}
        </a>
      )}
    </button>
  )
}

function Stat({
  icon,
  value,
  label,
}: {
  icon: React.ReactNode
  value: number
  label: string
}) {
  const plural = value !== 1 ? `${label}s` : label
  return (
    <div className="flex items-center gap-1.5">
      <span className="text-gray-400">{icon}</span>
      <span className="text-sm font-semibold text-gray-900">{value}</span>
      <span className="text-xs text-gray-500">{plural}</span>
    </div>
  )
}

/* ─── Icons ──────────────────────────────────────────────────────────────── */

function PersonIcon() {
  return (
    <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="8" cy="5" r="2.5" />
      <path d="M2.5 14c0-3 2.5-5 5.5-5s5.5 2 5.5 5" />
    </svg>
  )
}

function BriefcaseIcon() {
  return (
    <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="1.5" y="5" width="13" height="9" rx="1.5" />
      <path d="M5.5 5V3.5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1V5M1.5 9h13" />
    </svg>
  )
}

function LinkIcon() {
  return (
    <svg className="w-3 h-3" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6.5 9.5a3.5 3.5 0 0 0 5 0l2-2a3.5 3.5 0 0 0-5-5L7 4" />
      <path d="M9.5 6.5a3.5 3.5 0 0 0-5 0l-2 2a3.5 3.5 0 0 0 5 5L9 12" />
    </svg>
  )
}
