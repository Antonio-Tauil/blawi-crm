'use client'

import { cn, formatDate } from '@/lib/utils'
import type { Activity } from '@/types'

interface ActivityTimelineProps {
  activities: Activity[]
  onAdd: () => void
}

const ACTIVITY_CONFIG: Record<
  string,
  { label: string; iconColor: string; dotColor: string; icon: React.FC }
> = {
  CALL: {
    label: 'Call',
    iconColor: 'text-emerald-600',
    dotColor: 'bg-emerald-500',
    icon: PhoneIcon,
  },
  EMAIL: {
    label: 'Email',
    iconColor: 'text-indigo-600',
    dotColor: 'bg-indigo-500',
    icon: MailIcon,
  },
  MEETING: {
    label: 'Meeting',
    iconColor: 'text-violet-600',
    dotColor: 'bg-violet-500',
    icon: CalendarIcon,
  },
  NOTE: {
    label: 'Note',
    iconColor: 'text-amber-600',
    dotColor: 'bg-amber-500',
    icon: FileTextIcon,
  },
  TASK: {
    label: 'Task',
    iconColor: 'text-sky-600',
    dotColor: 'bg-sky-500',
    icon: CheckSquareIcon,
  },
}

export default function ActivityTimeline({ activities, onAdd }: ActivityTimelineProps) {
  return (
    <section aria-label="Activity timeline">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-sm font-semibold text-gray-900 tracking-wide uppercase">
          Activity
        </h3>
        <button
          type="button"
          onClick={onAdd}
          className={cn(
            'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg',
            'bg-indigo-600 text-white text-xs font-medium',
            'transition-colors duration-100 hover:bg-indigo-700',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2'
          )}
        >
          <PlusIcon />
          Add activity
        </button>
      </div>

      {activities.length === 0 ? (
        <Empty />
      ) : (
        <ol className="relative" aria-label="Activities">
          {/* Continuous rail line — the aesthetic anchor of this timeline */}
          <span
            aria-hidden="true"
            className="absolute left-[19px] top-2 bottom-2 w-px bg-gray-200"
          />

          {activities.map((activity, index) => {
            const config = ACTIVITY_CONFIG[activity.type] ?? ACTIVITY_CONFIG.NOTE
            const Icon = config.icon
            const isLast = index === activities.length - 1

            return (
              <li
                key={activity.id}
                className={cn('relative flex gap-4', !isLast && 'pb-6')}
              >
                {/* Node: icon circle sitting on the rail */}
                <div
                  className={cn(
                    'relative z-10 flex-shrink-0 w-10 h-10 rounded-full',
                    'bg-white border-2 border-gray-200',
                    'flex items-center justify-center',
                    config.iconColor
                  )}
                  aria-hidden="true"
                >
                  <Icon />
                  {/* Ink dot on the rail to mark the exact moment */}
                  <span
                    className={cn(
                      'absolute -bottom-0.5 left-1/2 -translate-x-1/2',
                      'w-1.5 h-1.5 rounded-full',
                      config.dotColor
                    )}
                  />
                </div>

                {/* Content */}
                <div className="min-w-0 flex-1 pt-1.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {activity.subject}
                    </p>
                    <time
                      dateTime={
                        typeof activity.date === 'string'
                          ? activity.date
                          : activity.date.toISOString()
                      }
                      className="flex-shrink-0 text-xs text-gray-400 tabular-nums"
                    >
                      {formatDate(activity.date, 'relative')}
                    </time>
                  </div>

                  <p className="text-xs text-indigo-600 font-medium mb-1">
                    {config.label}
                  </p>

                  {activity.description && (
                    <p className="text-sm text-gray-600 leading-relaxed">
                      {activity.description}
                    </p>
                  )}
                </div>
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}

function Empty() {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-3">
        <ClockIcon />
      </div>
      <p className="text-sm font-medium text-gray-900 mb-1">No activity yet</p>
      <p className="text-xs text-gray-500">
        Log a call, send an email, or add a note to start the timeline.
      </p>
    </div>
  )
}

/* ─── Icons ──────────────────────────────────────────────────────────────── */

function PlusIcon() {
  return (
    <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M8 3v10M3 8h10" />
    </svg>
  )
}

function PhoneIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 2.5a1 1 0 0 1 1-.5h1.5l1 2.5-1.5 1a7 7 0 0 0 3 3l1-1.5 2.5 1V10a1 1 0 0 1-.5 1C5.5 11 3 7 3 3.5v-1Z" />
    </svg>
  )
}

function MailIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <rect x="1.5" y="3.5" width="13" height="9" rx="1.5" />
      <path d="M1.5 5.5 8 9.5l6.5-4" />
    </svg>
  )
}

function CalendarIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="3" width="12" height="11" rx="1.5" />
      <path d="M2 7h12M5 2v2M11 2v2" />
    </svg>
  )
}

function FileTextIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 2H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V6L9 2Z" />
      <path d="M9 2v4h4M5 9h6M5 11.5h4" />
    </svg>
  )
}

function CheckSquareIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="2" width="12" height="12" rx="2" />
      <path d="m5 8 2 2 4-4" />
    </svg>
  )
}

function ClockIcon() {
  return (
    <svg className="w-5 h-5 text-gray-400" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
      <circle cx="8" cy="8" r="6" />
      <path d="M8 5v3.5l2 2" />
    </svg>
  )
}
