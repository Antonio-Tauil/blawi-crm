import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, formatDistanceToNow, parseISO } from 'date-fns'

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}

export function formatCurrency(value: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatDate(
  date: string | Date,
  formatType: 'short' | 'long' | 'relative' = 'short'
): string {
  const parsed = typeof date === 'string' ? parseISO(date) : date

  switch (formatType) {
    case 'short':
      return format(parsed, 'MMM d, yyyy')
    case 'long':
      return format(parsed, 'MMMM d, yyyy')
    case 'relative':
      return formatDistanceToNow(parsed, { addSuffix: true })
    default:
      return format(parsed, 'MMM d, yyyy')
  }
}

export function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('')
}

export function getStatusColor(status: string): string {
  switch (status.toUpperCase()) {
    case 'ACTIVE':
    case 'CUSTOMER':
      return 'bg-green-100 text-green-700'
    case 'LEAD':
      return 'bg-yellow-100 text-yellow-700'
    case 'INACTIVE':
      return 'bg-red-100 text-red-700'
    default:
      return 'bg-gray-100 text-gray-600'
  }
}

export function getDealStageColor(stage: string): string {
  switch (stage.toUpperCase()) {
    case 'LEAD':
      return 'bg-yellow-100 text-yellow-700'
    case 'QUALIFIED':
      return 'bg-blue-100 text-blue-700'
    case 'PROPOSAL':
      return 'bg-purple-100 text-purple-700'
    case 'NEGOTIATION':
      return 'bg-orange-100 text-orange-700'
    case 'WON':
      return 'bg-green-100 text-green-700'
    case 'LOST':
      return 'bg-red-100 text-red-700'
    default:
      return 'bg-gray-100 text-gray-600'
  }
}

export function getPriorityColor(priority: string): string {
  switch (priority.toUpperCase()) {
    case 'LOW':
      return 'bg-gray-100 text-gray-600'
    case 'MEDIUM':
      return 'bg-blue-100 text-blue-700'
    case 'HIGH':
      return 'bg-orange-100 text-orange-700'
    case 'URGENT':
      return 'bg-red-100 text-red-700'
    default:
      return 'bg-gray-100 text-gray-600'
  }
}

export function truncate(text: string, length: number = 100): string {
  if (text.length <= length) return text
  return text.slice(0, length).trimEnd() + '…'
}
