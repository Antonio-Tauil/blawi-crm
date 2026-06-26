import React from 'react'
import { cn } from '@/lib/utils'
import { getInitials } from '@/lib/utils'

type AvatarSize = 'sm' | 'md' | 'lg' | 'xl'

export interface AvatarProps {
  name: string
  src?: string
  size?: AvatarSize
  className?: string
}

const sizeClasses: Record<AvatarSize, string> = {
  sm: 'w-6 h-6 text-[10px]',
  md: 'w-8 h-8 text-xs',
  lg: 'w-10 h-10 text-sm',
  xl: 'w-12 h-12 text-base',
}

/**
 * Deterministic color palette derived from name hash.
 * Each slot is a [bg, text] pair drawn from the design system's status colors —
 * varied enough to distinguish people at a glance without being arbitrary.
 */
const AVATAR_PALETTES: Array<[string, string]> = [
  ['bg-indigo-100', 'text-indigo-700'],
  ['bg-blue-100',   'text-blue-700'],
  ['bg-purple-100', 'text-purple-700'],
  ['bg-green-100',  'text-green-700'],
  ['bg-orange-100', 'text-orange-700'],
  ['bg-red-100',    'text-red-700'],
  ['bg-yellow-100', 'text-yellow-700'],
  ['bg-gray-200',   'text-gray-700'],
]

function hashName(name: string): number {
  let h = 0
  for (let i = 0; i < name.length; i++) {
    h = (h * 31 + name.charCodeAt(i)) >>> 0
  }
  return h
}

function getPalette(name: string): [string, string] {
  return AVATAR_PALETTES[hashName(name) % AVATAR_PALETTES.length]
}

export function Avatar({ name, src, size = 'md', className }: AvatarProps) {
  const [bg, text] = getPalette(name)
  const initials = getInitials(name)

  const base = cn(
    'inline-flex shrink-0 items-center justify-center rounded-full font-semibold select-none overflow-hidden',
    sizeClasses[size],
    className
  )

  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={name}
        className={cn(base, 'object-cover')}
      />
    )
  }

  return (
    <span className={cn(base, bg, text)} aria-label={name} title={name}>
      {initials}
    </span>
  )
}
