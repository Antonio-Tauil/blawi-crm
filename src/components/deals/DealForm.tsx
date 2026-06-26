'use client'

import { useState, useId } from 'react'
import { cn } from '@/lib/utils'
import type { CreateDealInput } from '@/types'

type DealStage = 'LEAD' | 'QUALIFIED' | 'PROPOSAL' | 'NEGOTIATION' | 'WON' | 'LOST'

interface DealFormProps {
  initialData?: Partial<CreateDealInput>
  onSubmit: (data: CreateDealInput) => Promise<void>
  contacts: { id: string; firstName: string; lastName: string }[]
  companies: { id: string; name: string }[]
}

const STAGE_OPTIONS: { value: DealStage; label: string }[] = [
  { value: 'LEAD', label: 'Lead' },
  { value: 'QUALIFIED', label: 'Qualified' },
  { value: 'PROPOSAL', label: 'Proposal' },
  { value: 'NEGOTIATION', label: 'Negotiation' },
  { value: 'WON', label: 'Won' },
  { value: 'LOST', label: 'Lost' },
]

const fieldBase =
  'w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 ' +
  'transition-colors duration-150 ' +
  'focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ' +
  'disabled:cursor-not-allowed disabled:opacity-50'

const labelBase = 'block text-sm font-medium text-gray-700 mb-1.5'

function Field({
  label,
  htmlFor,
  required,
  children,
  hint,
}: {
  label: string
  htmlFor: string
  required?: boolean
  children: React.ReactNode
  hint?: string
}) {
  return (
    <div className="space-y-0">
      <label htmlFor={htmlFor} className={labelBase}>
        {label}
        {required && <span className="ml-0.5 text-red-500" aria-hidden="true">*</span>}
      </label>
      {children}
      {hint && <p className="mt-1 text-xs text-gray-400">{hint}</p>}
    </div>
  )
}

export function DealForm({ initialData, onSubmit, contacts, companies }: DealFormProps) {
  const uid = useId()

  const [form, setForm] = useState<CreateDealInput>({
    title: initialData?.title ?? '',
    value: initialData?.value ?? 0,
    stage: initialData?.stage ?? 'LEAD',
    probability: initialData?.probability ?? 20,
    closeDate: initialData?.closeDate ?? '',
    contactId: initialData?.contactId ?? '',
    companyId: initialData?.companyId ?? '',
  })

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const set = <K extends keyof CreateDealInput>(key: K, value: CreateDealInput[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)

    if (!form.title.trim()) {
      setError('Deal title is required.')
      return
    }

    setSubmitting(true)
    try {
      const payload: CreateDealInput = {
        ...form,
        value: Number(form.value),
        probability: Number(form.probability),
        closeDate: form.closeDate || undefined,
        contactId: form.contactId || undefined,
        companyId: form.companyId || undefined,
      }
      await onSubmit(payload)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const closeDateString =
    form.closeDate instanceof Date
      ? form.closeDate.toISOString().slice(0, 10)
      : typeof form.closeDate === 'string'
        ? form.closeDate
        : ''

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {/* Error banner */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-red-100 bg-red-50 px-3.5 py-3 text-sm text-red-700"
        >
          <span className="mt-px shrink-0 text-red-400" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <circle cx="8" cy="8" r="7.5" stroke="currentColor" />
              <path d="M8 4.5v4M8 11h.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </span>
          <span>{error}</span>
        </div>
      )}

      {/* Title */}
      <Field label="Deal title" htmlFor={`${uid}-title`} required>
        <input
          id={`${uid}-title`}
          type="text"
          value={form.title}
          onChange={(e) => set('title', e.target.value)}
          placeholder="e.g. Acme Corp — Enterprise License"
          className={fieldBase}
          required
          autoComplete="off"
        />
      </Field>

      {/* Value + Stage side by side */}
      <div className="grid grid-cols-2 gap-4">
        <Field label="Value (USD)" htmlFor={`${uid}-value`}>
          <input
            id={`${uid}-value`}
            type="number"
            min="0"
            step="1"
            value={form.value}
            onChange={(e) => set('value', Number(e.target.value))}
            placeholder="0"
            className={cn(fieldBase, 'font-mono')}
          />
        </Field>

        <Field label="Stage" htmlFor={`${uid}-stage`}>
          <select
            id={`${uid}-stage`}
            value={form.stage}
            onChange={(e) => set('stage', e.target.value as DealStage)}
            className={fieldBase}
          >
            {STAGE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </Field>
      </div>

      {/* Probability + Close date side by side */}
      <div className="grid grid-cols-2 gap-4">
        <Field
          label="Probability"
          htmlFor={`${uid}-probability`}
          hint={`${form.probability ?? 0}%`}
        >
          <input
            id={`${uid}-probability`}
            type="range"
            min="0"
            max="100"
            step="5"
            value={form.probability ?? 0}
            onChange={(e) => set('probability', Number(e.target.value))}
            className="w-full h-9 cursor-pointer accent-indigo-600"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={form.probability ?? 0}
          />
        </Field>

        <Field label="Close date" htmlFor={`${uid}-closeDate`}>
          <input
            id={`${uid}-closeDate`}
            type="date"
            value={closeDateString}
            onChange={(e) => set('closeDate', e.target.value)}
            className={fieldBase}
          />
        </Field>
      </div>

      {/* Contact */}
      <Field label="Contact" htmlFor={`${uid}-contact`}>
        <select
          id={`${uid}-contact`}
          value={form.contactId ?? ''}
          onChange={(e) => set('contactId', e.target.value || undefined)}
          className={fieldBase}
        >
          <option value="">No contact assigned</option>
          {contacts.map((c) => (
            <option key={c.id} value={c.id}>
              {c.firstName} {c.lastName}
            </option>
          ))}
        </select>
      </Field>

      {/* Company */}
      <Field label="Company" htmlFor={`${uid}-company`}>
        <select
          id={`${uid}-company`}
          value={form.companyId ?? ''}
          onChange={(e) => set('companyId', e.target.value || undefined)}
          className={fieldBase}
        >
          <option value="">No company assigned</option>
          {companies.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </Field>

      {/* Submit */}
      <div className="pt-1">
        <button
          type="submit"
          disabled={submitting}
          className={cn(
            'w-full inline-flex items-center justify-center gap-2',
            'h-10 px-4 rounded-lg text-sm font-medium',
            'bg-indigo-600 text-white',
            'hover:bg-indigo-700 active:bg-indigo-800',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2',
            'transition-colors duration-150',
            'disabled:opacity-50 disabled:cursor-not-allowed'
          )}
        >
          {submitting ? (
            <>
              <svg
                className="size-4 animate-spin"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
              Saving…
            </>
          ) : initialData ? (
            'Save changes'
          ) : (
            'Create deal'
          )}
        </button>
      </div>
    </form>
  )
}
