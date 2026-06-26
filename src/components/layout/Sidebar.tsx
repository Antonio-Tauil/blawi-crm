'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Users,
  Building2,
  TrendingUp,
  CheckSquare,
  FileText,
} from 'lucide-react'

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Contacts', href: '/contacts', icon: Users },
  { label: 'Companies', href: '/companies', icon: Building2 },
  { label: 'Deals', href: '/deals', icon: TrendingUp },
  { label: 'Tasks', href: '/tasks', icon: CheckSquare },
  { label: 'Documents', href: '/documents', icon: FileText },
]

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <aside
      className="fixed inset-y-0 left-0 z-40 flex flex-col"
      style={{ width: '240px', background: 'linear-gradient(180deg, #0f172a 0%, #0d1526 100%)' }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-slate-800">
        <div
          className="flex items-center justify-center rounded-lg shrink-0"
          style={{
            width: '32px',
            height: '32px',
            background: 'linear-gradient(135deg, #4f46e5 0%, #818cf8 100%)',
            boxShadow: '0 0 12px rgba(79,70,229,0.5)',
          }}
        >
          <TrendingUp size={16} color="white" strokeWidth={2.5} />
        </div>
        <span
          className="text-white font-semibold tracking-tight"
          style={{ fontSize: '1.0625rem', letterSpacing: '-0.01em' }}
        >
          Quoota CRM
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
        <p
          className="px-3 pb-2 text-slate-500 uppercase tracking-widest"
          style={{ fontSize: '0.625rem', fontWeight: 600, letterSpacing: '0.1em' }}
        >
          Menu
        </p>
        {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + '/')
          return (
            <Link
              key={href}
              href={href}
              className={[
                'group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150 outline-none focus-visible:ring-2 focus-visible:ring-indigo-400',
                active
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800',
              ].join(' ')}
              aria-current={active ? 'page' : undefined}
            >
              {/* Active indicator — the deliberate aesthetic risk: a glowing left-rail */}
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute inset-y-1.5 left-0 rounded-full"
                  style={{
                    width: '3px',
                    background: 'linear-gradient(180deg, #818cf8 0%, #4f46e5 100%)',
                    boxShadow: '0 0 8px rgba(129,140,248,0.7)',
                  }}
                />
              )}
              <Icon
                size={17}
                strokeWidth={active ? 2.25 : 1.75}
                className={active ? 'text-indigo-400' : 'text-slate-500 group-hover:text-slate-300 transition-colors duration-150'}
              />
              <span className="leading-none">{label}</span>
            </Link>
          )
        })}
      </nav>

      {/* Bottom divider + version */}
      <div className="px-3 pb-4 pt-2 border-t border-slate-800">
        <p className="px-3 text-slate-600" style={{ fontSize: '0.6875rem' }}>
          v1.0.0
        </p>
      </div>
    </aside>
  )
}
