import React from 'react'
import { cn } from '@/lib/utils'

export interface CardProps {
  title?: string
  description?: string
  action?: React.ReactNode
  children?: React.ReactNode
  className?: string
}

export function Card({ title, description, action, children, className }: CardProps) {
  const hasHeader = title || description || action

  return (
    <div
      className={cn(
        'bg-white rounded-xl shadow-sm border border-gray-100',
        'p-6',
        className
      )}
    >
      {hasHeader && (
        <div className="flex items-start justify-between gap-4 mb-5">
          <div className="flex flex-col gap-0.5 min-w-0">
            {title && (
              <h3 className="text-base font-semibold text-gray-900 leading-snug truncate">
                {title}
              </h3>
            )}
            {description && (
              <p className="text-sm text-gray-500 leading-snug">
                {description}
              </p>
            )}
          </div>
          {action && (
            <div className="shrink-0 flex items-center">
              {action}
            </div>
          )}
        </div>
      )}
      {children}
    </div>
  )
}
