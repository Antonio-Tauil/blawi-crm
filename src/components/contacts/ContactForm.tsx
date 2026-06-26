'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import type { CreateContactInput } from '@/types'
import { CONTACT_STATUSES } from '@/types'

interface Company {
  id: string
  name: string
}

interface ContactFormProps {
  initialData?: Partial<CreateContactInput>
  onSubmit: (data: CreateContactInput) => Promise<void>
  companies: Company[]
}

interface FormErrors {
  firstName?: string
  lastName?: string
}

export default function ContactForm({ initialData, onSubmit, companies }: ContactFormProps) {
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<FormErrors>({})
  const [form, setForm] = useState<CreateContactInput>({
    firstName: initialData?.firstName ?? '',
    lastName: initialData?.lastName ?? '',
    email: initialData?.email ?? '',
    phone: initialData?.phone ?? '',
    position: initialData?.position ?? '',
    status: initialData?.status ?? 'LEAD',
    companyId: initialData?.companyId ?? '',
  })

  function set<K extends keyof CreateContactInput>(key: K, value: CreateContactInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
    if (key === 'firstName' || key === 'lastName') {
      setErrors((prev) => ({ ...prev, [key]: undefined }))
    }
  }

  function validate(): boolean {
    const next: FormErrors = {}
    if (!form.firstName.trim()) next.firstName = 'First name is required.'
    if (!form.lastName.trim()) next.lastName = 'Last name is required.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      await onSubmit({
        ...form,
        email: form.email || undefined,
        phone: form.phone || undefined,
        position: form.position || undefined,
        companyId: form.companyId || undefined,
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* Name row */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field
          label="First name"
          required
          error={errors.firstName}
          htmlFor="firstName"
        >
          <Input
            id="firstName"
            value={form.firstName}
            onChange={(v) => set('firstName', v)}
            placeholder="Jane"
            aria-required={true}
            aria-describedby={errors.firstName ? 'firstName-error' : undefined}
          />
          {errors.firstName && (
            <FieldError id="firstName-error">{errors.firstName}</FieldError>
          )}
        </Field>

        <Field
          label="Last name"
          required
          error={errors.lastName}
          htmlFor="lastName"
        >
          <Input
            id="lastName"
            value={form.lastName}
            onChange={(v) => set('lastName', v)}
            placeholder="Smith"
            aria-required={true}
            aria-describedby={errors.lastName ? 'lastName-error' : undefined}
          />
          {errors.lastName && (
            <FieldError id="lastName-error">{errors.lastName}</FieldError>
          )}
        </Field>
      </div>

      {/* Contact details */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field label="Email" htmlFor="email">
          <Input
            id="email"
            type="email"
            value={form.email ?? ''}
            onChange={(v) => set('email', v)}
            placeholder="jane@example.com"
          />
        </Field>

        <Field label="Phone" htmlFor="phone">
          <Input
            id="phone"
            type="tel"
            value={form.phone ?? ''}
            onChange={(v) => set('phone', v)}
            placeholder="+1 555 000 0000"
          />
        </Field>
      </div>

      {/* Position */}
      <Field label="Position" htmlFor="position">
        <Input
          id="position"
          value={form.position ?? ''}
          onChange={(v) => set('position', v)}
          placeholder="Head of Partnerships"
        />
      </Field>

      {/* Status + Company */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field label="Status" htmlFor="status">
          <Select
            id="status"
            value={form.status ?? 'LEAD'}
            onChange={(v) => set('status', v as CreateContactInput['status'])}
          >
            {Object.entries(CONTACT_STATUSES).map(([, val]) => (
              <option key={val} value={val}>
                {val.charAt(0) + val.slice(1).toLowerCase()}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Company" htmlFor="companyId">
          <Select
            id="companyId"
            value={form.companyId ?? ''}
            onChange={(v) => set('companyId', v)}
          >
            <option value="">No company</option>
            {companies.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      {/* Submit */}
      <div className="flex justify-end pt-2">
        <Button type="submit" loading={loading}>
          {initialData ? 'Save changes' : 'Create contact'}
        </Button>
      </div>
    </form>
  )
}

/* ─── Internal primitives ─────────────────────────────────────────────────── */

function Field({
  label,
  required,
  error,
  htmlFor,
  children,
}: {
  label: string
  required?: boolean
  error?: string
  htmlFor: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={htmlFor}
        className="text-sm font-medium text-gray-700 select-none"
      >
        {label}
        {required && (
          <span className="ml-1 text-indigo-600" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
    </div>
  )
}

function FieldError({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <p id={id} role="alert" className="text-xs text-red-600 mt-1">
      {children}
    </p>
  )
}

function Input({
  id,
  type = 'text',
  value,
  onChange,
  placeholder,
  'aria-required': ariaRequired,
  'aria-describedby': ariaDescribedBy,
}: {
  id: string
  type?: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  'aria-required'?: boolean
  'aria-describedby'?: string
}) {
  return (
    <input
      id={id}
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      aria-required={ariaRequired}
      aria-describedby={ariaDescribedBy}
      className={cn(
        'w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5',
        'text-sm text-gray-900 placeholder-gray-400',
        'transition-colors duration-100',
        'hover:border-gray-300',
        'focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20'
      )}
    />
  )
}

function Select({
  id,
  value,
  onChange,
  children,
}: {
  id: string
  value: string
  onChange: (v: string) => void
  children: React.ReactNode
}) {
  return (
    <select
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={cn(
        'w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5',
        'text-sm text-gray-900',
        'transition-colors duration-100',
        'hover:border-gray-300',
        'focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20',
        'appearance-none cursor-pointer',
        'bg-[url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'16\' height=\'16\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%239ca3af\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'m6 9 6 6 6-6\'/%3E%3C/svg%3E")] bg-no-repeat bg-[right_0.75rem_center]'
      )}
    >
      {children}
    </select>
  )
}

function Button({
  type = 'button',
  loading,
  children,
}: {
  type?: 'button' | 'submit'
  loading?: boolean
  children: React.ReactNode
}) {
  return (
    <button
      type={type}
      disabled={loading}
      className={cn(
        'inline-flex items-center gap-2 px-5 py-2.5 rounded-lg',
        'bg-indigo-600 text-white text-sm font-medium',
        'transition-colors duration-100',
        'hover:bg-indigo-700',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2',
        'disabled:opacity-60 disabled:cursor-not-allowed'
      )}
    >
      {loading && <Spinner />}
      {children}
    </button>
  )
}

function Spinner() {
  return (
    <svg
      className="w-4 h-4 animate-spin"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="3"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  )
}
