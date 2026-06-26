import { ReactNode } from 'react'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

interface StatsCardProps {
  title: string
  value: string | number
  change?: string
  changeType?: 'up' | 'down' | 'neutral'
  icon: ReactNode
  color?: string
}

const CHANGE_CONFIG = {
  up: {
    textColor: '#16a34a',
    bgColor: '#f0fdf4',
    Icon: TrendingUp,
  },
  down: {
    textColor: '#dc2626',
    bgColor: '#fef2f2',
    Icon: TrendingDown,
  },
  neutral: {
    textColor: '#6b7280',
    bgColor: '#f9fafb',
    Icon: Minus,
  },
} as const

export default function StatsCard({
  title,
  value,
  change,
  changeType = 'neutral',
  icon,
  color = '#4f46e5',
}: StatsCardProps) {
  const changeCfg = CHANGE_CONFIG[changeType]

  return (
    <div
      className="bg-white rounded-xl border border-gray-100 p-5"
      style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)' }}
    >
      <div className="flex items-start justify-between gap-3">
        {/* Icon badge */}
        <div
          className="flex items-center justify-center rounded-lg shrink-0"
          style={{
            width: '40px',
            height: '40px',
            background: `${color}14`, // ~8% opacity tint
            color,
          }}
          aria-hidden="true"
        >
          {icon}
        </div>

        {/* Change badge */}
        {change && (
          <div
            className="flex items-center gap-1 rounded-full px-2 py-0.5"
            style={{
              background: changeCfg.bgColor,
              color: changeCfg.textColor,
            }}
          >
            <changeCfg.Icon
              size={11}
              strokeWidth={2.5}
              aria-hidden="true"
            />
            <span
              className="font-medium leading-none"
              style={{ fontSize: '0.6875rem' }}
            >
              {change}
            </span>
          </div>
        )}
      </div>

      {/* Value */}
      <div className="mt-3">
        <p
          className="font-bold text-gray-900 leading-none"
          style={{
            fontSize: '1.75rem',
            letterSpacing: '-0.03em',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {value}
        </p>
        <p className="mt-1 text-sm text-gray-500 leading-snug">{title}</p>
      </div>
    </div>
  )
}
