import React from 'react'
import { cn } from '@/lib/utils'

type SpinnerSize = 'sm' | 'md' | 'lg'
type SpinnerColor = 'white' | 'indigo'

export interface SpinnerProps {
  size?: SpinnerSize
  color?: SpinnerColor
  className?: string
}

const sizeMap: Record<SpinnerSize, number> = {
  sm: 14,
  md: 20,
  lg: 28,
}

const strokeMap: Record<SpinnerSize, number> = {
  sm: 2,
  md: 2.5,
  lg: 3,
}

const colorMap: Record<SpinnerColor, { outer: string; inner: string }> = {
  white: {
    outer: 'rgba(255,255,255,0.3)',
    inner: 'rgba(255,255,255,1)',
  },
  indigo: {
    outer: 'rgba(99,102,241,0.25)',
    inner: 'rgba(99,102,241,1)',
  },
}

/**
 * Dual-ring counter-rotation spinner.
 * Two arcs spin in opposite directions — a deliberate visual metaphor for
 * the two-party nature of a CRM relationship (agent ↔ contact, buyer ↔ seller).
 * Unusual enough to be memorable; grounded enough to earn its place.
 */
export function Spinner({ size = 'md', color = 'indigo', className }: SpinnerProps) {
  const px = sizeMap[size]
  const stroke = strokeMap[size]
  const r = (px - stroke * 2) / 2
  const cx = px / 2
  const circumference = 2 * Math.PI * r
  // Outer arc: 75% of circumference
  const outerDash = circumference * 0.75
  // Inner arc: 50% of circumference
  const innerDash = circumference * 0.5

  const { outer, inner } = colorMap[color]

  return (
    <svg
      width={px}
      height={px}
      viewBox={`0 0 ${px} ${px}`}
      fill="none"
      aria-label="Loading"
      role="status"
      className={cn('shrink-0', className)}
      style={{ ['--spinner-size' as string]: `${px}px` }}
    >
      <style>{`
        @keyframes crm-spin-cw {
          to { transform: rotate(360deg); }
        }
        @keyframes crm-spin-ccw {
          to { transform: rotate(-360deg); }
        }
        @media (prefers-reduced-motion: reduce) {
          .crm-spinner-cw, .crm-spinner-ccw { animation: none; opacity: 0.6; }
        }
      `}</style>

      {/* Outer track */}
      <circle
        cx={cx}
        cy={cx}
        r={r}
        stroke={outer}
        strokeWidth={stroke}
      />

      {/* Outer moving arc — clockwise */}
      <g
        className="crm-spinner-cw"
        style={{
          transformOrigin: `${cx}px ${cx}px`,
          animation: 'crm-spin-cw 0.9s linear infinite',
        }}
      >
        <circle
          cx={cx}
          cy={cx}
          r={r}
          stroke={inner}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${outerDash} ${circumference}`}
          strokeDashoffset={0}
          transform={`rotate(-90, ${cx}, ${cx})`}
        />
      </g>

      {/* Inner track */}
      <circle
        cx={cx}
        cy={cx}
        r={r * 0.55}
        stroke={outer}
        strokeWidth={stroke * 0.8}
      />

      {/* Inner moving arc — counter-clockwise */}
      <g
        className="crm-spinner-ccw"
        style={{
          transformOrigin: `${cx}px ${cx}px`,
          animation: 'crm-spin-ccw 0.7s linear infinite',
        }}
      >
        <circle
          cx={cx}
          cy={cx}
          r={r * 0.55}
          stroke={inner}
          strokeWidth={stroke * 0.8}
          strokeLinecap="round"
          strokeDasharray={`${innerDash} ${2 * Math.PI * r * 0.55}`}
          strokeDashoffset={0}
          transform={`rotate(-90, ${cx}, ${cx})`}
        />
      </g>
    </svg>
  )
}
