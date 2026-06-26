'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Search } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface SearchBarProps {
  placeholder?: string
  defaultValue?: string
  paramName?: string
  className?: string
}

export function SearchBar({
  placeholder = 'Search…',
  defaultValue = '',
  paramName = 'search',
  className,
}: SearchBarProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  // Initialise from URL param, falling back to defaultValue prop
  const initialValue = searchParams.get(paramName) ?? defaultValue
  const [value, setValue] = useState(initialValue)

  // Keep local state in sync if the URL param changes externally (e.g. a
  // filter pill clears the search param)
  useEffect(() => {
    const current = searchParams.get(paramName) ?? ''
    setValue(current)
  }, [searchParams, paramName])

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const pushUpdate = useCallback(
    (next: string) => {
      const params = new URLSearchParams(searchParams.toString())
      if (next.trim()) {
        params.set(paramName, next.trim())
      } else {
        params.delete(paramName)
      }
      // Reset to first page whenever the query changes
      params.delete('page')
      const qs = params.toString()
      router.push(qs ? `?${qs}` : '?')
    },
    [router, searchParams, paramName],
  )

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value
    setValue(next)

    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      pushUpdate(next)
    }, 300)
  }

  // Flush on unmount so there are no stale timers
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  return (
    <div className={cn('relative flex items-center', className)}>
      <span
        className="pointer-events-none absolute left-3 flex items-center text-gray-400"
        aria-hidden="true"
      >
        <Search className="w-4 h-4" />
      </span>
      <input
        type="search"
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        aria-label={placeholder}
        className={cn(
          'w-full pl-9 pr-4 py-2 text-sm',
          'bg-white border border-gray-200 rounded-lg',
          'text-gray-900 placeholder:text-gray-400',
          'hover:border-gray-300',
          'focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20',
          'transition-colors duration-150',
        )}
      />
    </div>
  )
}
