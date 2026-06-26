'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import type { CreateCompanyInput } from '@/types'
import { COMPANY_SIZES } from '@/types'

interface CompanyFormProps {
  initialData?: Partial<CreateCompanyInput>
  onSubmit: (data: CreateCompanyInput) => Promise<void>
}

interface FormErrors {
  name?: string
}

export default function CompanyForm({ initialData, onSubmit }: CompanyFormProps) {
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<FormErrors>({})
  const [form, setForm] = useState<CreateCompanyInput>({
    name: initialData?.name ?? '',
    industry: initialData?.industry ?? '',
    website: initialData?.website ?? '',
    phone: initialData?.phone ?? '',
    email: initialData?.email ?? '',
    address: initialData?.address ?? '',
    size: initialData?.size ?? undefined,
  })

  function set<K extends keyof CreateCompanyInput>(key: K, value: CreateCompanyInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
    if (key === 'name') {
      setErrors((prev) => ({ ...prev, name: undefined }))
    }
  }

  function validate(): boolean {
    const next: FormErrors = {}
    if (!form.name.trim()) next.name = 'Company name is required.'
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
        industry: form.industry || undefined,
        website: form.website || undefined,
        phone: form.phone || undefined,
        email: form.email || undefined,
        address: form.address || undefined,
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* Company name */}
      <Field label="Company name" required error={errors.name} htmlFor="name">
        <Input
          id="name"
          value={form.name}
          onChange={(v) => set('name', v)}
          placeholder="Acme Corp"
          aria-required={true}
          aria-describedby={errors.name ? 'name-error' : undefined}
        />
        {errors.name && (
          <p id="name-error" role="alert" className="text-xs text-red-600 mt-1">
            {errors.name}
          </p>
        )}
      </Field>

      {/* Industry + Size */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field label="Industry" htmlFor="industry">
          <Input
            id="industry"
            value={form.industry ?? ''}
            onChange={(v) => set('industry', v)}
            placeholder="Technology"
          />
        </Field>

        <Field label="Size" htmlFor="size">
          <Select
            id="size"
            value={form.size ?? ''}
            onChange={(v) =>
              set('size', (v || undefined) as CreateCompanyInput['size'])
            }
          >
            <option value="">Not specified</option>
            {Object.entries(COMPANY_SIZES).map(([, val]) => (
              <option key={val} value={val}>
                {val.charAt(0) + val.slice(1).toLowerCase()}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      {/* Website */}
      <Field label="Website" htmlFor="website">
        <Input
          id="website"
          type="url"
          value={form.website ?? ''}
          onChange={(v) => set('website', v)}
          placeholder="https://acme.com"
        />
      </Field>

      {/* Phone + Email */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field label="Phone" htmlFor="phone">
          <Input
            id="phone"
            type="tel"
            value={form.phone ?? ''}
            onChange={(v) => set('phone', v)}
            placeholder="+1 555 000 0000"
          />
        </Field>

        <Field label="Email" htmlFor="email">
          <Input
            id="email"
            type="email"
            value={form.email ?? ''}
            onChange={(v) => set('email', v)}
            placeholder="hello@acme.com"
          />
        </Field>
      </div>

      {/* Address */}
      <Field label="Address" htmlFor="address">
        <textarea
          id="address"
          value={form.address ?? ''}
          onChange={(e) => set('address', e.target.value)}
          placeholder="123 Market St, San Francisco, CA 94105"
          rows={2}
          className={cn(
            'w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5',
            'text-sm text-gray-900 placeholder-gray-400 resize-none',
            'transition-colors duration-100',
            'hover:border-gray-300',
            'focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20'
          )}
        />
      </Field>

      {/* Submit */}
      <div className="flex justify-end pt-2">
        <Button type="submit" loading={loading}>
          {initialData ? 'Save changes' : 'Create company'}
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
      <label htmlFor={htmlFor} className="text-sm font-medium text-gray-700 select-none">
        {label}
        {required && (
          <span className="ml-1 text-indigo-600" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {error && (
        <p role="alert" className="text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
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
    <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  )
}
