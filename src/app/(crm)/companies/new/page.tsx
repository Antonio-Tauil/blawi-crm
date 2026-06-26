'use client'

import { useRouter } from 'next/navigation'
import Link from 'next/link'
import CompanyForm from '@/components/companies/CompanyForm'
import type { CreateCompanyInput } from '@/types'

export default function NewCompanyPage() {
  const router = useRouter()

  async function handleSubmit(data: CreateCompanyInput) {
    const res = await fetch('/api/companies', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })

    if (!res.ok) {
      const json = await res.json().catch(() => ({}))
      throw new Error(json.error ?? 'Failed to create company')
    }

    router.push('/companies')
    router.refresh()
  }

  return (
    <div className="min-h-full bg-gray-50 px-6 py-6">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-2 text-sm text-gray-500" aria-label="Breadcrumb">
        <Link href="/companies" className="transition-colors hover:text-gray-900 focus-visible:outline-none focus-visible:underline">
          Companies
        </Link>
        <ChevronIcon />
        <span className="text-gray-900 font-medium">New company</span>
      </nav>

      {/* Card */}
      <div className="mx-auto max-w-2xl">
        <div className="mb-6">
          <h2
            className="font-semibold text-gray-900 leading-tight"
            style={{ fontSize: '1.375rem', letterSpacing: '-0.02em' }}
          >
            Add a company
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Companies group your contacts and deals under a single account.
          </p>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <CompanyForm onSubmit={handleSubmit} />
        </div>
      </div>
    </div>
  )
}

function ChevronIcon() {
  return (
    <svg className="h-3.5 w-3.5 text-gray-300" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 12l4-4-4-4" />
    </svg>
  )
}
