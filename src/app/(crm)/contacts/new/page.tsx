'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import ContactForm from '@/components/contacts/ContactForm'
import type { CreateContactInput } from '@/types'

interface Company {
  id: string
  name: string
}

export default function NewContactPage() {
  const router = useRouter()
  const [companies, setCompanies] = useState<Company[]>([])
  const [loadingCompanies, setLoadingCompanies] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchCompanies() {
      try {
        const res = await fetch('/api/companies?limit=200')
        if (!res.ok) throw new Error('Failed to load companies')
        const data = await res.json()
        // API may return { companies: [...] } or an array
        setCompanies(Array.isArray(data) ? data : (data.companies ?? []))
      } catch {
        // Non-critical — user can still create a contact without a company
        setCompanies([])
      } finally {
        setLoadingCompanies(false)
      }
    }
    fetchCompanies()
  }, [])

  async function handleSubmit(data: CreateContactInput) {
    setError(null)
    const res = await fetch('/api/contacts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })

    if (!res.ok) {
      const body = await res.json().catch(() => ({}))
      throw new Error(body.error ?? 'Failed to create contact')
    }

    const contact = await res.json()
    router.push(`/contacts/${contact.id}`)
  }

  return (
    <div className="max-w-2xl">
      {/* Page title */}
      <div className="mb-6">
        <nav className="flex items-center gap-2 text-sm text-gray-500 mb-3" aria-label="Breadcrumb">
          <a href="/contacts" className="hover:text-gray-700 transition-colors">Contacts</a>
          <ChevronRightIcon />
          <span className="text-gray-900 font-medium">New contact</span>
        </nav>
        <h2
          className="font-semibold text-gray-900 leading-tight"
          style={{ fontSize: '1.375rem', letterSpacing: '-0.02em' }}
        >
          Add a contact
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Fill in what you know. You can always add more later.
        </p>
      </div>

      {/* Card */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        {error && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <AlertIcon />
            <span>{error}</span>
          </div>
        )}

        {loadingCompanies ? (
          <FormSkeleton />
        ) : (
          <ContactForm
            companies={companies}
            onSubmit={async (data) => {
              try {
                await handleSubmit(data)
              } catch (err) {
                setError(err instanceof Error ? err.message : 'Something went wrong.')
                throw err // Re-throw so ContactForm can clear its loading state
              }
            }}
          />
        )}
      </div>
    </div>
  )
}

/* ─── Skeleton ───────────────────────────────────────────────────────────── */

function FormSkeleton() {
  return (
    <div className="animate-pulse space-y-5" aria-hidden="true">
      <div className="grid grid-cols-2 gap-5">
        <div className="space-y-2">
          <div className="h-3.5 w-20 bg-gray-200 rounded" />
          <div className="h-10 bg-gray-100 rounded-lg" />
        </div>
        <div className="space-y-2">
          <div className="h-3.5 w-20 bg-gray-200 rounded" />
          <div className="h-10 bg-gray-100 rounded-lg" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-5">
        <div className="space-y-2">
          <div className="h-3.5 w-14 bg-gray-200 rounded" />
          <div className="h-10 bg-gray-100 rounded-lg" />
        </div>
        <div className="space-y-2">
          <div className="h-3.5 w-14 bg-gray-200 rounded" />
          <div className="h-10 bg-gray-100 rounded-lg" />
        </div>
      </div>
      <div className="space-y-2">
        <div className="h-3.5 w-16 bg-gray-200 rounded" />
        <div className="h-10 bg-gray-100 rounded-lg" />
      </div>
    </div>
  )
}

/* ─── Icons ──────────────────────────────────────────────────────────────── */

function ChevronRightIcon() {
  return (
    <svg className="w-3.5 h-3.5 text-gray-400" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 4l4 4-4 4" />
    </svg>
  )
}

function AlertIcon() {
  return (
    <svg className="w-4 h-4 mt-0.5 shrink-0" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="8" cy="8" r="6.5" />
      <path d="M8 5v3.5M8 11h.01" />
    </svg>
  )
}
