'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { Bell, ChevronDown, LogOut, User } from 'lucide-react'

const PATH_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/contacts': 'Contacts',
  '/companies': 'Companies',
  '/deals': 'Deals',
  '/tasks': 'Tasks',
  '/documents': 'Documents',
}

function getPageTitle(pathname: string): string {
  // Exact match first
  if (PATH_TITLES[pathname]) return PATH_TITLES[pathname]
  // Segment prefix match
  const segment = '/' + pathname.split('/')[1]
  return PATH_TITLES[segment] ?? 'CRM'
}

interface HeaderProps {
  title?: string
}

export default function Header({ title }: HeaderProps) {
  const router = useRouter()
  const pathname = usePathname()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const pageTitle = title ?? getPageTitle(pathname)

  // Close dropdown on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  async function handleLogout() {
    if (loggingOut) return
    setLoggingOut(true)
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
    } finally {
      router.push('/login')
    }
  }

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between bg-white border-b border-gray-200 px-6 h-14">
      {/* Page title */}
      <h1
        className="font-semibold text-gray-900 leading-none"
        style={{ fontSize: '1.0625rem', letterSpacing: '-0.01em' }}
      >
        {pageTitle}
      </h1>

      {/* Right controls */}
      <div className="flex items-center gap-2">
        {/* Notification bell */}
        <button
          type="button"
          aria-label="Notifications"
          className="relative flex items-center justify-center w-9 h-9 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <Bell size={18} strokeWidth={1.75} />
          {/* Unread dot */}
          <span
            aria-hidden="true"
            className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-indigo-500"
            style={{ boxShadow: '0 0 0 2px white' }}
          />
        </button>

        {/* User menu */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setDropdownOpen((v) => !v)}
            aria-expanded={dropdownOpen}
            aria-haspopup="true"
            aria-label="User menu"
            className="flex items-center gap-2 pl-2 pr-1 py-1 rounded-lg hover:bg-gray-100 transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            {/* Avatar */}
            <span
              className="flex items-center justify-center rounded-full bg-indigo-100 text-indigo-700 font-semibold shrink-0"
              style={{ width: '30px', height: '30px', fontSize: '0.75rem' }}
              aria-hidden="true"
            >
              U
            </span>
            <ChevronDown
              size={14}
              strokeWidth={2}
              className={[
                'text-gray-400 transition-transform duration-150',
                dropdownOpen ? 'rotate-180' : '',
              ].join(' ')}
            />
          </button>

          {/* Dropdown panel */}
          {dropdownOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-1.5 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden"
              style={{ width: '180px', top: '100%' }}
            >
              <div className="px-4 py-3 border-b border-gray-100">
                <p className="text-sm font-medium text-gray-900 leading-tight">Your account</p>
                <p className="text-xs text-gray-500 mt-0.5 truncate">atauil@quoota.com</p>
              </div>
              <div className="py-1">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => { setDropdownOpen(false); router.push('/profile') }}
                  className="flex w-full items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors duration-100 outline-none focus-visible:bg-gray-50"
                >
                  <User size={15} strokeWidth={1.75} className="text-gray-400" />
                  Profile
                </button>
                <button
                  type="button"
                  role="menuitem"
                  disabled={loggingOut}
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors duration-100 outline-none focus-visible:bg-red-50 disabled:opacity-50"
                >
                  <LogOut size={15} strokeWidth={1.75} className="text-red-400" />
                  {loggingOut ? 'Signing out…' : 'Sign out'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
