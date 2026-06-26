'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import ContactForm from '@/components/contacts/ContactForm'
import type { CreateContactInput } from '@/types'

interface Company {
  id: string
  name: string
}

export default function EditContactPage() {
  const router = useRouter()
  const params = useParams<{ id: string }>()
  const id = params.id

  const [initialData, setInitialData] = useState<Partial<CreateContactInput> | null>(null)
  const [companies, setCompanies] = useState<Company[]>([])
  const [contactName, setContactName] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)

  useEffect(() => {
    async function load() {
      setLoading(true)
      setError(null)
      try {
        const [contactRes, companiesRes] = await Promise.all([
          fetch(`/api/contacts/${id}`),
          fetch('/api/companies?limit=200'),
        ])

        if (!contactRes.ok) {
          if (contactRes.status === 404) {
            setError('This contact no longer exists.')
          } else {
            setError('Failed to load contact. Please try again.')
          }
          return
        }

        const contact = await contactRes.json()
        setContactName(`${contact.firstName} ${contact.lastName}`)
        setInitialData({
          firstName: contact.firstName,
          lastName: contact.lastName,
          email: contact.email ?? '',
          phone: contact.phone ?? '',
          position: contact.position ?? '',
          status: contact.status,
          companyId: contact.companyId ?? '',
        })

        if (companiesRes.ok) {
          const data = await companiesRes.json()
          setCompanies(Array.isArray(data) ? data : (data.companies ?? []))
        }
      } catch {
        setError('Something went wrong. Please refresh the page.')
      } finally {
        setLoading(false)
      }
    }

    if (id) load()
  }, [id])

  async function handleSubmit(data: CreateContactInput) {
    setSubmitError(null)

    const res = await fetch(`/api/contacts/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })

    if (!res.ok) {
      const body = await res.json().catch(() => ({}))
      const msg = body.error ?? 'Failed to save changes.'
      setSubmitError(msg)
      throw new Error(msg)
    }

    router.push(`/contacts/${id}`)
    router.refresh()
  }

  /* ── Render states ────────────────────────────────────────────────────── */

  if (loading) {
    return (
      <div className="max-w-2xl">
        <div className="mb-6 space-y-3 animate-pulse">
          <div className="h-4 w-48 bg-gray-200 rounded" />
          <div className="h-7 w-64 bg-gray-200 rounded" />
          <div className="h-4 w-96 bg-gray-100 rounded" />
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <FormSkeleton />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-2xl">
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700"
        >
          <AlertIcon />
          <div>
            <p className="font-medium mb-1">Could not load contact</p>
            <p>{error}</p>
          </div>
        </div>
        <div className="mt-4">
          <button
            type="button"
            onClick={() => router.push('/contacts')}
            className="inline-flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ChevronLeftIcon />
            Back to contacts
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-500 mb-3" aria-label="Breadcrumb">
        <a href="/contacts" className="hover:text-gray-700 transition-colors">Contacts</a>
        <ChevronRightIcon />
        {contactName && (
          <>
            <a
              href={`/contacts/${id}`}
              className="hover:text-gray-700 transition-colors truncate max-w-[12rem]"
            >
              {contactName}
            </a>
            <ChevronRightIcon />
          </>
        )}
        <span className="text-gray-900 font-medium">Edit</span>
      </nav>

      {/* Title */}
      <div className="mb-6">
        <h2
          className="font-semibold text-gray-900 leading-tight"
          style={{ fontSize: '1.375rem', letterSpacing: '-0.02em' }}
        >
          Edit {contactName || 'contact'}
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Changes save immediately when you click "Save changes."
        </p>
      </div>

      {/* Form card */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        {submitError && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <AlertIcon />
            <span>{submitError}</span>
          </div>
        )}

        {initialData && (
          <ContactForm
            initialData={initialData}
            companies={companies}
            onSubmit={async (data) => {
              try {
                await handleSubmit(data)
              } catch (err) {
                // Error already set in submitError; re-throw so ContactForm clears loading
                throw err
              }
            }}
          />
        )}
      </div>

      {/* Danger zone */}
      <div className="mt-6 bg-white rounded-xl border border-red-100 shadow-sm p-5">
        <h3 className="text-sm font-semibold text-gray-900 mb-1">Danger zone</h3>
        <p className="text-sm text-gray-500 mb-4">
          Deleting a contact is permanent and removes all linked activities and notes.
        </p>
        <DeleteButton contactId={id} contactName={contactName} />
      </div>
    </div>
  )
}

/* ─── Delete button ──────────────────────────────────────────────────────── */

function DeleteButton({ contactId, contactName }: { contactId: string; contactName: string }) {
  const router = useRouter()
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleDelete() {
    setDeleting(true)
    setError(null)
    try {
      const res = await fetch(`/api/contacts/${contactId}`, { method: 'DELETE' })
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body.error ?? 'Failed to delete contact.')
      }
      router.push('/contacts')
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete contact.')
      setDeleting(false)
      setConfirming(false)
    }
  }

  if (!confirming) {
    return (
      <>
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-red-200 text-sm font-medium text-red-600 hover:bg-red-50 hover:border-red-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
        >
          <TrashIcon />
          Delete contact
        </button>
        {error && (
          <p role="alert" className="mt-2 text-xs text-red-600">{error}</p>
        )}
      </>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-red-700 font-medium">
        Delete <span className="font-semibold">{contactName || 'this contact'}</span>? This cannot be undone.
      </p>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={handleDelete}
          disabled={deleting}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
        >
          {deleting ? <SmallSpinner /> : <TrashIcon />}
          {deleting ? 'Deleting…' : 'Yes, delete'}
        </button>
        <button
          type="button"
          onClick={() => setConfirming(false)}
          disabled={deleting}
          className="inline-flex items-center px-4 py-2 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-400"
        >
          Cancel
        </button>
      </div>
    </div>
  )
}

/* ─── Skeleton ───────────────────────────────────────────────────────────── */

function FormSkeleton() {
  return (
    <div className="animate-pulse space-y-5" aria-hidden="true">
      <div className="grid grid-cols-2 gap-5">
        {[1, 2].map((n) => (
          <div key={n} className="space-y-2">
            <div className="h-3.5 w-20 bg-gray-200 rounded" />
            <div className="h-10 bg-gray-100 rounded-lg" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-5">
        {[1, 2].map((n) => (
          <div key={n} className="space-y-2">
            <div className="h-3.5 w-14 bg-gray-200 rounded" />
            <div className="h-10 bg-gray-100 rounded-lg" />
          </div>
        ))}
      </div>
      <div className="space-y-2">
        <div className="h-3.5 w-16 bg-gray-200 rounded" />
        <div className="h-10 bg-gray-100 rounded-lg" />
      </div>
      <div className="grid grid-cols-2 gap-5">
        {[1, 2].map((n) => (
          <div key={n} className="space-y-2">
            <div className="h-3.5 w-16 bg-gray-200 rounded" />
            <div className="h-10 bg-gray-100 rounded-lg" />
          </div>
        ))}
      </div>
      <div className="flex justify-end">
        <div className="h-10 w-32 bg-gray-200 rounded-lg" />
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

function ChevronLeftIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10 12L6 8l4-4" />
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

function TrashIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2.5 4h11M5.5 4V2.5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1V4M6.5 7v5M9.5 7v5M3.5 4l.5 9.5a1 1 0 0 0 1 .5h6a1 1 0 0 0 1-.5l.5-9.5" />
    </svg>
  )
}

function SmallSpinner() {
  return (
    <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  )
}
