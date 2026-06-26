'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface PaginationProps {
  currentPage: number
  totalPages: number
  baseUrl: string
}

/** Build a URL by setting the ?page= param on baseUrl. */
function pageUrl(baseUrl: string, page: number): string {
  // baseUrl may already carry query params (e.g. /contacts?search=foo)
  const [path, existingQs] = baseUrl.split('?')
  const params = new URLSearchParams(existingQs ?? '')
  if (page === 1) {
    params.delete('page')
  } else {
    params.set('page', String(page))
  }
  const qs = params.toString()
  return qs ? `${path}?${qs}` : path
}

/**
 * Return an array of page numbers (or null for ellipsis) to render,
 * keeping at most 5 page tokens visible at once.
 *
 * Examples for totalPages = 20:
 *   currentPage = 1  → [1, 2, 3, null, 20]
 *   currentPage = 10 → [1, null, 9, 10, 11, null, 20]
 *   currentPage = 20 → [1, null, 18, 19, 20]
 */
function buildPageWindows(current: number, total: number): (number | null)[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }

  const pages: (number | null)[] = []

  const addRange = (from: number, to: number) => {
    for (let i = from; i <= to; i++) pages.push(i)
  }

  // Always show first page
  pages.push(1)

  const windowStart = Math.max(2, current - 1)
  const windowEnd = Math.min(total - 1, current + 1)

  if (windowStart > 2) pages.push(null) // left ellipsis
  addRange(windowStart, windowEnd)
  if (windowEnd < total - 1) pages.push(null) // right ellipsis

  // Always show last page
  pages.push(total)

  return pages
}

export function Pagination({ currentPage, totalPages, baseUrl }: PaginationProps) {
  const router = useRouter()

  if (totalPages <= 1) return null

  const pages = buildPageWindows(currentPage, totalPages)

  const navigate = (page: number) => {
    router.push(pageUrl(baseUrl, page))
  }

  return (
    <nav
      className="flex items-center justify-center gap-1"
      aria-label="Pagination"
    >
      {/* Previous */}
      <button
        type="button"
        onClick={() => navigate(currentPage - 1)}
        disabled={currentPage <= 1}
        aria-label="Previous page"
        className={cn(
          'inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium',
          'border border-gray-200 bg-white text-gray-700',
          'hover:bg-gray-50 hover:border-gray-300',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500',
          'transition-colors duration-150',
          'disabled:pointer-events-none disabled:opacity-40',
        )}
      >
        <ChevronLeft className="w-4 h-4" aria-hidden="true" />
        <span className="hidden sm:inline">Previous</span>
      </button>

      {/* Page numbers */}
      <div className="flex items-center gap-1">
        {pages.map((p, idx) =>
          p === null ? (
            <span
              key={`ellipsis-${idx}`}
              className="w-9 text-center text-sm text-gray-400 select-none"
              aria-hidden="true"
            >
              &hellip;
            </span>
          ) : (
            <button
              key={p}
              type="button"
              onClick={() => navigate(p)}
              aria-label={`Page ${p}`}
              aria-current={p === currentPage ? 'page' : undefined}
              className={cn(
                'w-9 h-9 rounded-lg text-sm font-medium',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500',
                'transition-colors duration-150',
                p === currentPage
                  ? 'bg-indigo-600 text-white border border-indigo-600'
                  : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gray-300',
              )}
            >
              {p}
            </button>
          ),
        )}
      </div>

      {/* Next */}
      <button
        type="button"
        onClick={() => navigate(currentPage + 1)}
        disabled={currentPage >= totalPages}
        aria-label="Next page"
        className={cn(
          'inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium',
          'border border-gray-200 bg-white text-gray-700',
          'hover:bg-gray-50 hover:border-gray-300',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500',
          'transition-colors duration-150',
          'disabled:pointer-events-none disabled:opacity-40',
        )}
      >
        <span className="hidden sm:inline">Next</span>
        <ChevronRight className="w-4 h-4" aria-hidden="true" />
      </button>
    </nav>
  )
}
