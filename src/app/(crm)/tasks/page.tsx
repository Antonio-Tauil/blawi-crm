'use client'

import { useState, useEffect, useCallback } from 'react'
import { Plus, CheckSquare, Clock, Loader2, AlertCircle } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { TaskList } from '@/components/tasks/TaskList'
import { TaskForm } from '@/components/tasks/TaskForm'
import PageHeader from '@/components/layout/PageHeader'
import { cn } from '@/lib/utils'
import type { TaskWithRelations, TaskStatus, CreateTaskInput } from '@/types'

// ─── filter tab config ─────────────────────────────────────────────────────

type FilterKey = 'ALL' | TaskStatus

interface FilterTab {
  key: FilterKey
  label: string
  dotClass: string
}

const FILTER_TABS: FilterTab[] = [
  { key: 'ALL',         label: 'All',         dotClass: 'bg-gray-400'   },
  { key: 'PENDING',     label: 'Pending',     dotClass: 'bg-yellow-400' },
  { key: 'IN_PROGRESS', label: 'In progress', dotClass: 'bg-blue-500'   },
  { key: 'COMPLETED',   label: 'Completed',   dotClass: 'bg-green-500'  },
  { key: 'CANCELLED',   label: 'Cancelled',   dotClass: 'bg-gray-300'   },
]

// ─── page ──────────────────────────────────────────────────────────────────

export default function TasksPage() {
  const [tasks, setTasks]     = useState<TaskWithRelations[]>([])
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState<string | null>(null)
  const [filter, setFilter]   = useState<FilterKey>('ALL')
  const [modalOpen, setModalOpen] = useState(false)

  // Contacts + deals for the create form
  const [contacts, setContacts] = useState<{ id: string; firstName: string; lastName: string }[]>([])
  const [deals,    setDeals]    = useState<{ id: string; title: string }[]>([])

  // ── fetch tasks ──────────────────────────────────────────────────────────

  const fetchTasks = useCallback(async () => {
    setLoading(true)
    setFetchError(null)
    try {
      const res = await fetch('/api/tasks?limit=200')
      if (!res.ok) throw new Error(`Server error ${res.status}`)
      const json = await res.json()
      setTasks(json.data ?? [])
    } catch (err) {
      setFetchError(err instanceof Error ? err.message : 'Could not load tasks.')
    } finally {
      setLoading(false)
    }
  }, [])

  // ── fetch form lookup data ────────────────────────────────────────────────

  useEffect(() => {
    fetchTasks()

    // Contacts for form
    fetch('/api/contacts?limit=200')
      .then(r => r.json())
      .then(j => setContacts(
        (j.data ?? []).map((c: { id: string; firstName: string; lastName: string }) => ({
          id: c.id,
          firstName: c.firstName,
          lastName: c.lastName,
        }))
      ))
      .catch(() => { /* non-fatal */ })

    // Deals for form
    fetch('/api/deals?limit=200')
      .then(r => r.json())
      .then(j => setDeals(
        (j.data ?? []).map((d: { id: string; title: string }) => ({
          id: d.id,
          title: d.title,
        }))
      ))
      .catch(() => { /* non-fatal */ })
  }, [fetchTasks])

  // ── create task ───────────────────────────────────────────────────────────

  async function handleCreate(data: CreateTaskInput) {
    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (!res.ok) {
      const json = await res.json().catch(() => ({}))
      throw new Error(json.error ?? `Request failed (${res.status})`)
    }
    setModalOpen(false)
    await fetchTasks()
  }

  // ── status change ─────────────────────────────────────────────────────────

  async function handleStatusChange(id: string, status: TaskStatus) {
    // Optimistic update
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status } : t))
    try {
      const res = await fetch(`/api/tasks/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      if (!res.ok) throw new Error('Update failed')
    } catch {
      // Revert on failure
      await fetchTasks()
    }
  }

  // ── delete ────────────────────────────────────────────────────────────────

  async function handleDelete(id: string) {
    // Optimistic remove
    setTasks(prev => prev.filter(t => t.id !== id))
    try {
      const res = await fetch(`/api/tasks/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Delete failed')
    } catch {
      await fetchTasks()
    }
  }

  // ── derived ───────────────────────────────────────────────────────────────

  function countFor(key: FilterKey): number {
    if (key === 'ALL') return tasks.length
    return tasks.filter(t => t.status === key).length
  }

  const filteredTasks = filter === 'ALL'
    ? tasks
    : tasks.filter(t => t.status === filter)

  // Counts for overdue indicator in header description
  const overdueCount = tasks.filter(t => {
    if (!t.dueDate || t.status === 'COMPLETED' || t.status === 'CANCELLED') return false
    return new Date(t.dueDate) < new Date()
  }).length

  // ── render ────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-screen-xl mx-auto px-6 py-8">

        {/* Page header */}
        <PageHeader
          title="Tasks"
          description={
            overdueCount > 0
              ? `${overdueCount} task${overdueCount !== 1 ? 's' : ''} past due`
              : 'Manage your team\'s to-dos and follow-ups'
          }
          action={
            <button
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-sm font-medium rounded-lg shadow-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              <Plus className="w-4 h-4" />
              New task
            </button>
          }
        />

        {/* Status filter tabs */}
        <div
          className="flex items-center gap-1 mb-5 bg-white rounded-xl border border-gray-100 shadow-sm p-1.5 overflow-x-auto"
          role="tablist"
          aria-label="Filter tasks by status"
        >
          {FILTER_TABS.map(tab => {
            const count = countFor(tab.key)
            const active = filter === tab.key
            return (
              <button
                key={tab.key}
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.key)}
                className={cn(
                  'relative flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500',
                  active
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                )}
              >
                <span className={cn(
                  'w-2 h-2 rounded-full flex-shrink-0 transition-opacity',
                  tab.dotClass,
                  active ? 'opacity-70' : 'opacity-100'
                )} />
                {tab.label}
                <span className={cn(
                  'inline-flex items-center justify-center text-xs tabular-nums rounded-md px-1.5 min-w-[1.25rem] h-5 font-semibold',
                  active
                    ? 'bg-indigo-500 text-indigo-100'
                    : 'bg-gray-100 text-gray-500'
                )}>
                  {count}
                </span>
              </button>
            )
          })}
        </div>

        {/* Content area */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3">
            <Loader2 className="w-6 h-6 text-indigo-400 animate-spin" />
            <p className="text-sm text-gray-500">Loading tasks…</p>
          </div>
        ) : fetchError ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3 bg-white rounded-xl border border-gray-100 shadow-sm">
            <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center">
              <AlertCircle className="w-5 h-5 text-red-500" />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-gray-900 mb-1">Could not load tasks</p>
              <p className="text-xs text-gray-500">{fetchError}</p>
            </div>
            <button
              onClick={fetchTasks}
              className="mt-1 text-xs text-indigo-600 hover:text-indigo-800 font-medium underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500 rounded"
            >
              Try again
            </button>
          </div>
        ) : (
          <TaskList
            tasks={filteredTasks}
            onStatusChange={handleStatusChange}
            onDelete={handleDelete}
          />
        )}

        {/* Progress summary strip — only when tasks exist */}
        {!loading && !fetchError && tasks.length > 0 && (
          <div className="mt-4 flex items-center gap-5 px-1">
            <CompletionBar tasks={tasks} />
          </div>
        )}
      </div>

      {/* New task modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="New task"
        size="md"
      >
        <TaskForm
          onSubmit={handleCreate}
          contacts={contacts}
          deals={deals}
        />
      </Modal>
    </div>
  )
}

// ─── completion bar ───────────────────────────────────────────────────────────

function CompletionBar({ tasks }: { tasks: TaskWithRelations[] }) {
  const total     = tasks.length
  const completed = tasks.filter(t => t.status === 'COMPLETED').length
  const pct       = total > 0 ? Math.round((completed / total) * 100) : 0

  return (
    <div className="flex items-center gap-3 flex-1 min-w-0">
      <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
        <div
          className="h-full bg-indigo-500 rounded-full transition-all duration-500"
          style={{ width: `${pct}%` }}
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>
      <span className="text-xs text-gray-500 whitespace-nowrap tabular-nums">
        {completed} / {total} completed
      </span>
      <CheckSquare className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />
    </div>
  )
}
