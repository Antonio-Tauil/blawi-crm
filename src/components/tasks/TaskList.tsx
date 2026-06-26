'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Trash2, CheckSquare, Square, AlertCircle, Clock, User, Briefcase } from 'lucide-react'
import { cn, formatDate, getPriorityColor } from '@/lib/utils'
import type { TaskWithRelations, TaskStatus } from '@/types'

interface TaskListProps {
  tasks: TaskWithRelations[]
  onStatusChange: (id: string, status: TaskStatus) => Promise<void>
  onDelete: (id: string) => Promise<void>
}

const STATUS_CONFIG: Record<TaskStatus, { label: string; dot: string }> = {
  PENDING:     { label: 'Pending',     dot: 'bg-yellow-400' },
  IN_PROGRESS: { label: 'In Progress', dot: 'bg-blue-500'   },
  COMPLETED:   { label: 'Completed',   dot: 'bg-green-500'  },
  CANCELLED:   { label: 'Cancelled',   dot: 'bg-gray-400'   },
}

const PRIORITY_LABEL: Record<string, string> = {
  LOW:    'Low',
  MEDIUM: 'Medium',
  HIGH:   'High',
  URGENT: 'Urgent',
}

const STATUS_ORDER: TaskStatus[] = ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']

function isOverdue(dueDate: Date | string | null | undefined, status: TaskStatus): boolean {
  if (!dueDate || status === 'COMPLETED' || status === 'CANCELLED') return false
  return new Date(dueDate) < new Date()
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-14 h-14 rounded-full bg-indigo-50 flex items-center justify-center mb-4">
        <CheckSquare className="w-7 h-7 text-indigo-400" />
      </div>
      <p className="text-gray-900 font-medium text-base mb-1">No tasks yet</p>
      <p className="text-gray-500 text-sm max-w-xs">
        Tasks you create will show up here. Add one to get started.
      </p>
    </div>
  )
}

interface TaskRowProps {
  task: TaskWithRelations
  onStatusChange: (id: string, status: TaskStatus) => Promise<void>
  onDelete: (id: string) => Promise<void>
}

function TaskRow({ task, onStatusChange, onDelete }: TaskRowProps) {
  const [busy, setBusy] = useState(false)
  const completed = task.status === 'COMPLETED'
  const overdue = isOverdue(task.dueDate, task.status)

  async function handleToggle() {
    if (busy) return
    setBusy(true)
    try {
      const next: TaskStatus = completed ? 'PENDING' : 'COMPLETED'
      await onStatusChange(task.id, next)
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete() {
    if (busy) return
    setBusy(true)
    try {
      await onDelete(task.id)
    } finally {
      setBusy(false)
    }
  }

  const statusCfg = STATUS_CONFIG[task.status]
  const priorityClass = getPriorityColor(task.priority)

  return (
    <tr className={cn(
      'group border-b border-gray-100 transition-colors',
      completed ? 'bg-gray-50/60' : 'hover:bg-indigo-50/30',
      busy && 'opacity-60 pointer-events-none'
    )}>
      {/* Checkbox */}
      <td className="pl-5 pr-3 py-3.5 w-10">
        <button
          onClick={handleToggle}
          aria-label={completed ? 'Mark incomplete' : 'Mark complete'}
          className="text-gray-400 hover:text-indigo-600 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500 rounded"
        >
          {completed
            ? <CheckSquare className="w-5 h-5 text-indigo-600" />
            : <Square className="w-5 h-5" />}
        </button>
      </td>

      {/* Title */}
      <td className="pr-4 py-3.5 min-w-0">
        <span className={cn(
          'text-sm font-medium text-gray-900 leading-snug',
          completed && 'line-through text-gray-400'
        )}>
          {task.title}
        </span>
        {task.description && (
          <p className="text-xs text-gray-400 mt-0.5 truncate max-w-xs">{task.description}</p>
        )}
      </td>

      {/* Priority */}
      <td className="pr-4 py-3.5 whitespace-nowrap">
        <span className={cn('inline-flex items-center px-2 py-0.5 rounded text-xs font-medium', priorityClass)}>
          {task.priority === 'URGENT' && <AlertCircle className="w-3 h-3 mr-1" />}
          {PRIORITY_LABEL[task.priority]}
        </span>
      </td>

      {/* Status */}
      <td className="pr-4 py-3.5 whitespace-nowrap">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-600">
          <span className={cn('w-1.5 h-1.5 rounded-full flex-shrink-0', statusCfg.dot)} />
          {statusCfg.label}
        </span>
      </td>

      {/* Due date */}
      <td className="pr-4 py-3.5 whitespace-nowrap">
        {task.dueDate ? (
          <span className={cn(
            'inline-flex items-center gap-1 text-xs',
            overdue ? 'text-red-600 font-medium' : 'text-gray-500'
          )}>
            <Clock className="w-3 h-3 flex-shrink-0" />
            {formatDate(task.dueDate)}
            {overdue && <span className="sr-only">(overdue)</span>}
          </span>
        ) : (
          <span className="text-xs text-gray-300">—</span>
        )}
      </td>

      {/* Contact */}
      <td className="pr-4 py-3.5 whitespace-nowrap">
        {task.contact ? (
          <Link
            href={`/contacts/${task.contact.id}`}
            className="inline-flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500 rounded"
          >
            <User className="w-3 h-3 flex-shrink-0" />
            {task.contact.firstName} {task.contact.lastName}
          </Link>
        ) : (
          <span className="text-xs text-gray-300">—</span>
        )}
      </td>

      {/* Deal */}
      <td className="pr-4 py-3.5 whitespace-nowrap">
        {task.deal ? (
          <Link
            href={`/deals/${task.deal.id}`}
            className="inline-flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500 rounded"
          >
            <Briefcase className="w-3 h-3 flex-shrink-0" />
            <span className="truncate max-w-[120px]">{task.deal.title}</span>
          </Link>
        ) : (
          <span className="text-xs text-gray-300">—</span>
        )}
      </td>

      {/* Actions */}
      <td className="pr-4 py-3.5 w-10">
        <button
          onClick={handleDelete}
          aria-label="Delete task"
          className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-600 transition-all focus-visible:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-500 rounded p-0.5"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </td>
    </tr>
  )
}

interface GroupedSectionProps {
  status: TaskStatus
  tasks: TaskWithRelations[]
  onStatusChange: (id: string, status: TaskStatus) => Promise<void>
  onDelete: (id: string) => Promise<void>
}

function GroupedSection({ status, tasks, onStatusChange, onDelete }: GroupedSectionProps) {
  const [open, setOpen] = useState(true)
  const cfg = STATUS_CONFIG[status]

  return (
    <>
      <tr>
        <td colSpan={8} className="bg-gray-50 border-b border-gray-100">
          <button
            onClick={() => setOpen(o => !o)}
            className="w-full flex items-center gap-2 px-5 py-2 text-left hover:bg-gray-100 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500"
          >
            <span className={cn('w-2 h-2 rounded-full flex-shrink-0', cfg.dot)} />
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              {cfg.label}
            </span>
            <span className="text-xs text-gray-400 font-normal ml-1">({tasks.length})</span>
            <svg
              className={cn('w-3.5 h-3.5 text-gray-400 ml-auto transition-transform', !open && '-rotate-90')}
              viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>
        </td>
      </tr>
      {open && tasks.map(task => (
        <TaskRow
          key={task.id}
          task={task}
          onStatusChange={onStatusChange}
          onDelete={onDelete}
        />
      ))}
    </>
  )
}

export function TaskList({ tasks, onStatusChange, onDelete }: TaskListProps) {
  const [groupByStatus, setGroupByStatus] = useState(true)

  if (tasks.length === 0) return <EmptyState />

  const grouped = STATUS_ORDER.reduce<Record<TaskStatus, TaskWithRelations[]>>(
    (acc, s) => { acc[s] = tasks.filter(t => t.status === s); return acc },
    { PENDING: [], IN_PROGRESS: [], COMPLETED: [], CANCELLED: [] }
  )

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100 bg-gray-50/50">
        <p className="text-xs text-gray-500">{tasks.length} task{tasks.length !== 1 ? 's' : ''}</p>
        <button
          onClick={() => setGroupByStatus(g => !g)}
          className={cn(
            'text-xs px-2.5 py-1 rounded-md border transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500',
            groupByStatus
              ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-medium'
              : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
          )}
        >
          {groupByStatus ? 'Grouped' : 'Flat list'}
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px]">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="pl-5 pr-3 py-2.5 w-10" />
              <th className="pr-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Task</th>
              <th className="pr-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Priority</th>
              <th className="pr-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
              <th className="pr-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Due</th>
              <th className="pr-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Contact</th>
              <th className="pr-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Deal</th>
              <th className="pr-4 py-2.5 w-10" />
            </tr>
          </thead>
          <tbody>
            {groupByStatus
              ? STATUS_ORDER.filter(s => grouped[s].length > 0).map(s => (
                  <GroupedSection
                    key={s}
                    status={s}
                    tasks={grouped[s]}
                    onStatusChange={onStatusChange}
                    onDelete={onDelete}
                  />
                ))
              : tasks.map(task => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    onStatusChange={onStatusChange}
                    onDelete={onDelete}
                  />
                ))
            }
          </tbody>
        </table>
      </div>
    </div>
  )
}
