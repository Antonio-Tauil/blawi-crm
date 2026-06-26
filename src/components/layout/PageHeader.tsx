import { ReactNode } from 'react'

interface PageHeaderProps {
  title: string
  description?: string
  action?: ReactNode
}

export default function PageHeader({ title, description, action }: PageHeaderProps) {
  return (
    <div className="flex items-start justify-between gap-4 mb-6">
      <div className="min-w-0">
        <h2
          className="font-semibold text-gray-900 leading-tight truncate"
          style={{ fontSize: '1.375rem', letterSpacing: '-0.02em' }}
        >
          {title}
        </h2>
        {description && (
          <p className="mt-1 text-sm text-gray-500 leading-snug">{description}</p>
        )}
      </div>
      {action && (
        <div className="shrink-0 flex items-center gap-2">{action}</div>
      )}
    </div>
  )
}
