import React from 'react'
import { cn } from '@/lib/utils'

type BadgeColor = 'gray' | 'green' | 'yellow' | 'blue' | 'purple' | 'orange' | 'red' | 'indigo'
type BadgeSize = 'sm' | 'md'

export interface BadgeProps {
  color?: BadgeColor
  size?: BadgeSize
  children: React.ReactNode
  className?: string
}

const colorClasses: Record<BadgeColor, string> = {
  gray:   'bg-gray-100   text-gray-600',
  green:  'bg-green-100  text-green-700',
  yellow: 'bg-yellow-100 text-yellow-700',
  blue:   'bg-blue-100   text-blue-700',
  purple: 'bg-purple-100 text-purple-700',
  orange: 'bg-orange-100 text-orange-700',
  red:    'bg-red-100    text-red-700',
  indigo: 'bg-indigo-100 text-indigo-700',
}

const sizeClasses: Record<BadgeSize, string> = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-1 text-xs',
}

export function Badge({ color = 'gray', size = 'md', children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full font-medium leading-none',
        colorClasses[color],
        sizeClasses[size],
        className
      )}
    >
      {children}
    </span>
  )
}
