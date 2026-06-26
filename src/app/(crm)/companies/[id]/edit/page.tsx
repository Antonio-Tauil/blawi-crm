'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import CompanyForm from '@/components/companies/CompanyForm'
import type { CreateCompanyInput } from '@/types'

export default function EditCompanyPage() {
  const router = useRouter()
  const params = useParams<{ id: string }>()
  const id = params.id

  const [initialData, setInitialData] = useState<Partial<CreateCompanyInput> | null>(null)
  const [companyName, setCompanyName] = useState<string>('')
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/companies/${id}`)
        if (!res.ok) {
          const json = await res.json().catch(() => ({}))
          setLoadError(json.error ?? 'Company not found')
          return
        }
        const { company } = await res.json()
        setCompanyName(company.name ?? '')
        setInitialData({
          name: company.name ?? '',
          industry: company.industry ?? '',
          website: company.website ?? '',
          phone: company.phone ?? '',
          email: company.email ?? '',
          address: company.address ?? '',
          size: company.size ?? undefined,
        })
      } catch {
        setLoadError('Failed to load company data.')
      }
    }
    load()
  }, [id])

  async function handleSubmit(data: CreateCompanyInput) {
    const res = await fetch(`/api/companies/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (!res.ok) {
      const json = await res.json().catch(() => ({}))
      throw new Error(json.error ?? 'Failed to update company')
    }
    router.push(`/companies/${id}`)
    router.refresh()
  }

  if (loadError) {
    return (
      <div className="flex min-h-full items-center justify-center bg-gray-50 px-6 py-12">
        <div className="text-center">
          <p className="text-sm font-medium text-red-600">{loadError}</p>
          <Link
            href="/companies"
            className="mt-4 inline-block text-sm text-indigo-600 hover:underline"
          >
            Back to companies
          </Link>
        </div>
      </div>
    )
  }

  if (!initialData) {
    return (
      <div className="flex min-h-full items-center justify-center bg-gray-50 px-6 py-12">
        <LoadingSpinner />
      </div>
    )
  }

  return (
    <div className="min-h-full bg-gray-50 px-6 py-6">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-2 text-sm text-gray-500" aria-label="Breadcrumb">
        <Link href="/companies" className="transition-colors hover:text-gray-900 focus-visible:outline-none focus-visible:underline">
          Companies
        </Link>
        <ChevronIcon />
        <Link
          href={`/companies/${id}`}
          className="truncate max-w-[160px] transition-colors hover:text-gray-900 focus-visible:outline-none focus-visible:underline"
        >
          {companyName}
        </Link>
        <ChevronIcon />
        <span className="text-gray-900 font-medium">Edit</span>
      </nav>

      {/* Card */}
      <div className="mx-auto max-w-2xl">
        <div className="mb-6">
          <h2
            className="font-semibold text-gray-900 leading-tight"
            style={{ fontSize: '1.375rem', letterSpacing: '-0.02em' }}
          >
            Edit company
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Update the details for <span className="font-medium text-gray-700">{companyName}</span>.
          </p>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <CompanyForm initialData={initialData} onSubmit={handleSubmit} />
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

function LoadingSpinner() {
  return (
    <div className="flex flex-col items-center gap-3 text-gray-500" role="status" aria-live="polite">
      <svg
        className="h-6 w-6 animate-spin text-indigo-600"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
      </svg>
      <span className="text-sm">Loading company…</span>
    </div>
  )
}
