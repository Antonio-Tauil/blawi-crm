'use client'

import { useState, FormEvent } from 'react'
import { cn } from '@/lib/utils'
import type { CreateTaskInput, TaskPriority, TaskStatus } from '@/types'

interface TaskFormProps {
  initialData?: Partial<CreateTaskInput>
  onSubmit: (data: CreateTaskInput) => Promise<void>
  contacts: { id: string; firstName: string; lastName: string }[]
  deals: { id: string; title: string }[]
}

const PRIORITY_OPTIONS: { value: TaskPriority; label: string; desc: string }[] = [
  { value: 'LOW',    label: 'Low',    desc: 'No rush'           },
  { value: 'MEDIUM', label: 'Medium', desc: 'Normal timeline'   },
  { value: 'HIGH',   label: 'High',   desc: 'Needs attention'   },
  { value: 'URGENT', label: 'Urgent', desc: 'Do this now'       },
]

const STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: 'PENDING',     label: 'Pending'     },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'COMPLETED',   label: 'Completed'   },
  { value: 'CANCELLED',   label: 'Cancelled'   },
]

function Label({ htmlFor, children, required }: { htmlFor: string; children: React.ReactNode; required?: boolean }) {
  return (
    <label htmlFor={htmlFor} className="block text-sm font-medium text-gray-700 mb-1.5">
      {children}
      {required && <span className="text-red-500 ml-0.5" aria-hidden>*</span>}
    </label>
  )
}

const inputBase = 'block w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 shadow-sm transition-colors focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-50 disabled:cursor-not-allowed'

export function TaskForm({ initialData, onSubmit, contacts, deals }: TaskFormProps) {
  const [title, setTitle] = useState(initialData?.title ?? '')
  const [description, setDescription] = useState(initialData?.description ?? '')
  const [dueDate, setDueDate] = useState<string>(() => {
    if (!initialData?.dueDate) return ''
    const d = new Date(initialData.dueDate)
    return d.toISOString().slice(0, 16)
  })
  const [priority, setPriority] = useState<TaskPriority>(initialData?.priority ?? 'MEDIUM')
  const [status, setStatus]     = useState<TaskStatus>(initialData?.status ?? 'PENDING')
  const [contactId, setContactId] = useState(initialData?.contactId ?? '')
  const [dealId, setDealId]       = useState(initialData?.dealId ?? '')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!title.trim()) { setError('Title is required.'); return }
    setError(null)
    setSubmitting(true)
    try {
      await onSubmit({
        title:       title.trim(),
        description: description.trim() || undefined,
        dueDate:     dueDate ? new Date(dueDate) : undefined,
        priority,
        status,
        contactId:   contactId || undefined,
        dealId:      dealId    || undefined,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const isEdit = Boolean(initialData?.title)

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">

      {/* Title */}
      <div>
        <Label htmlFor="task-title" required>Title</Label>
        <input
          id="task-title"
          type="text"
          value={title}
          onChange={e => { setTitle(e.target.value); setError(null) }}
          placeholder="e.g. Follow up with Acme Corp"
          className={cn(inputBase, !title.trim() && error ? 'border-red-400 focus:border-red-400 focus:ring-red-400/20' : '')}
          disabled={submitting}
          required
          aria-required={true}
        />
        {!title.trim() && error && (
          <p className="mt-1.5 text-xs text-red-600" role="alert">{error}</p>
        )}
      </div>

      {/* Description */}
      <div>
        <Label htmlFor="task-description">Description</Label>
        <textarea
          id="task-description"
          value={description}
          onChange={e => setDescription(e.target.value)}
          placeholder="Add any context or notes about this task…"
          rows={3}
          className={cn(inputBase, 'resize-none leading-relaxed')}
          disabled={submitting}
        />
      </div>

      {/* Due date + Priority row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="task-due">Due date</Label>
          <input
            id="task-due"
            type="datetime-local"
            value={dueDate}
            onChange={e => setDueDate(e.target.value)}
            className={inputBase}
            disabled={submitting}
          />
        </div>

        <div>
          <Label htmlFor="task-priority">Priority</Label>
          <select
            id="task-priority"
            value={priority}
            onChange={e => setPriority(e.target.value as TaskPriority)}
            className={inputBase}
            disabled={submitting}
          >
            {PRIORITY_OPTIONS.map(opt => (
              <option key={opt.value} value={opt.value}>
                {opt.label} — {opt.desc}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Status (only relevant on edit) */}
      {isEdit && (
        <div>
          <Label htmlFor="task-status">Status</Label>
          <select
            id="task-status"
            value={status}
            onChange={e => setStatus(e.target.value as TaskStatus)}
            className={inputBase}
            disabled={submitting}
          >
            {STATUS_OPTIONS.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
      )}

      {/* Contact + Deal row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="task-contact">Contact</Label>
          <select
            id="task-contact"
            value={contactId}
            onChange={e => setContactId(e.target.value)}
            className={inputBase}
            disabled={submitting}
          >
            <option value="">None</option>
            {contacts.map(c => (
              <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>
            ))}
          </select>
        </div>

        <div>
          <Label htmlFor="task-deal">Deal</Label>
          <select
            id="task-deal"
            value={dealId}
            onChange={e => setDealId(e.target.value)}
            className={inputBase}
            disabled={submitting}
          >
            <option value="">None</option>
            {deals.map(d => (
              <option key={d.id} value={d.id}>{d.title}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Global error */}
      {error && title.trim() && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2" role="alert">
          {error}
        </p>
      )}

      {/* Submit */}
      <div className="pt-1">
        <button
          type="submit"
          disabled={submitting}
          className="w-full sm:w-auto px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-sm font-medium rounded-lg shadow-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {submitting ? (isEdit ? 'Saving…' : 'Creating…') : (isEdit ? 'Save changes' : 'Create task')}
        </button>
      </div>
    </form>
  )
}
