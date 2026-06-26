'use client'

import { useRouter } from 'next/navigation'
import { cn, getInitials, getStatusColor } from '@/lib/utils'
import type { ContactWithRelations } from '@/types'

interface ContactCardProps {
  contact: ContactWithRelations
}

export default function ContactCard({ contact }: ContactCardProps) {
  const router = useRouter()
  const fullName = `${contact.firstName} ${contact.lastName}`
  const initials = getInitials(fullName)

  return (
    <button
      type="button"
      onClick={() => router.push(`/contacts/${contact.id}`)}
      className={cn(
        'w-full text-left bg-white rounded-xl border border-gray-100 shadow-sm p-5',
        'transition-all duration-150 ease-out',
        'hover:shadow-md hover:border-gray-200 hover:-translate-y-px',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2'
      )}
    >
      <div className="flex items-start gap-4">
        {/* Avatar */}
        <div
          className="flex-shrink-0 w-11 h-11 rounded-full bg-indigo-100 flex items-center justify-center"
          aria-hidden="true"
        >
          <span className="text-sm font-semibold text-indigo-700 tracking-wide">
            {initials}
          </span>
        </div>

        {/* Body */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-sm font-semibold text-gray-900 truncate">
              {fullName}
            </span>
            <span
              className={cn(
                'flex-shrink-0 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium',
                getStatusColor(contact.status)
              )}
            >
              {contact.status.charAt(0) + contact.status.slice(1).toLowerCase()}
            </span>
          </div>

          {contact.position && (
            <p className="text-xs text-gray-500 truncate mb-2">
              {contact.position}
            </p>
          )}

          <dl className="space-y-1">
            {contact.email && (
              <div className="flex items-center gap-1.5">
                <MailIcon />
                <dt className="sr-only">Email</dt>
                <dd className="text-xs text-gray-600 truncate">{contact.email}</dd>
              </div>
            )}
            {contact.phone && (
              <div className="flex items-center gap-1.5">
                <PhoneIcon />
                <dt className="sr-only">Phone</dt>
                <dd className="text-xs text-gray-600 truncate">{contact.phone}</dd>
              </div>
            )}
            {contact.company && (
              <div className="flex items-center gap-1.5">
                <BuildingIcon />
                <dt className="sr-only">Company</dt>
                <dd className="text-xs text-gray-600 truncate">{contact.company.name}</dd>
              </div>
            )}
          </dl>
        </div>
      </div>
    </button>
  )
}

function MailIcon() {
  return (
    <svg
      className="w-3.5 h-3.5 text-gray-400 flex-shrink-0"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <rect x="1.5" y="3.5" width="13" height="9" rx="1.5" />
      <path d="M1.5 5.5 8 9.5l6.5-4" />
    </svg>
  )
}

function PhoneIcon() {
  return (
    <svg
      className="w-3.5 h-3.5 text-gray-400 flex-shrink-0"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 2.5a1 1 0 0 1 1-.5h1.5l1 2.5-1.5 1a7 7 0 0 0 3 3l1-1.5 2.5 1V10a1 1 0 0 1-.5 1C5.5 11 3 7 3 3.5v-1Z" />
    </svg>
  )
}

function BuildingIcon() {
  return (
    <svg
      className="w-3.5 h-3.5 text-gray-400 flex-shrink-0"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="3" width="12" height="11" rx="1" />
      <path d="M5 14V9h2v5M9 14V9h2v5M2 6h12" />
    </svg>
  )
}
