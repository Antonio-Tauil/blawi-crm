'use client'

import { useState, useRef, useEffect } from 'react'
import { cn, formatDate } from '@/lib/utils'
import type { Note } from '@/types'

interface NotesListProps {
  notes: Note[]
  onAdd: (content: string) => Promise<void>
  onDelete: (id: string) => Promise<void>
}

export default function NotesList({ notes, onAdd, onDelete }: NotesListProps) {
  const [draft, setDraft] = useState('')
  const [adding, setAdding] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Auto-grow textarea
  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }, [draft])

  async function handleAdd() {
    const content = draft.trim()
    if (!content) return
    setAdding(true)
    try {
      await onAdd(content)
      setDraft('')
    } finally {
      setAdding(false)
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id)
    try {
      await onDelete(id)
    } finally {
      setDeletingId(null)
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    // Cmd/Ctrl + Enter submits
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault()
      handleAdd()
    }
  }

  return (
    <section aria-label="Notes">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-900 tracking-wide uppercase">
          Notes
        </h3>
        <span className="text-xs text-gray-400 tabular-nums">
          {notes.length} {notes.length === 1 ? 'note' : 'notes'}
        </span>
      </div>

      {/* Compose */}
      <div className="bg-gray-50 rounded-xl border border-gray-200 p-4 mb-6">
        <label htmlFor="note-draft" className="sr-only">
          New note
        </label>
        <textarea
          id="note-draft"
          ref={textareaRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Write a note…"
          rows={2}
          className={cn(
            'w-full bg-transparent text-sm text-gray-900 placeholder-gray-400',
            'resize-none focus:outline-none leading-relaxed',
            'min-h-[3rem]'
          )}
          aria-label="Note content"
        />
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-200">
          <p className="text-xs text-gray-400 hidden sm:block">
            <kbd className="font-mono bg-white border border-gray-200 rounded px-1 py-0.5 text-[10px]">
              ⌘
            </kbd>
            {' '}+{' '}
            <kbd className="font-mono bg-white border border-gray-200 rounded px-1 py-0.5 text-[10px]">
              ↵
            </kbd>
            {' '}to save
          </p>
          <button
            type="button"
            onClick={handleAdd}
            disabled={adding || !draft.trim()}
            className={cn(
              'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg',
              'bg-indigo-600 text-white text-xs font-medium',
              'transition-colors duration-100 hover:bg-indigo-700',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2',
              'disabled:opacity-50 disabled:cursor-not-allowed'
            )}
          >
            {adding ? <Spinner /> : <PlusIcon />}
            Add note
          </button>
        </div>
      </div>

      {/* Notes list */}
      {notes.length === 0 ? (
        <Empty />
      ) : (
        <ul className="space-y-3" aria-label="Notes list">
          {notes.map((note) => (
            <li
              key={note.id}
              className={cn(
                'group relative bg-white rounded-xl border border-gray-100 shadow-sm px-4 py-4',
                'transition-shadow duration-150 hover:shadow-md'
              )}
            >
              <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap break-words pr-8">
                {note.content}
              </p>

              <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-50">
                <time
                  dateTime={
                    typeof note.createdAt === 'string'
                      ? note.createdAt
                      : note.createdAt.toISOString()
                  }
                  className="text-xs text-gray-400 tabular-nums"
                >
                  {formatDate(note.createdAt, 'relative')}
                </time>

                <button
                  type="button"
                  onClick={() => handleDelete(note.id)}
                  disabled={deletingId === note.id}
                  aria-label={`Delete note from ${formatDate(note.createdAt, 'short')}`}
                  className={cn(
                    'opacity-0 group-hover:opacity-100',
                    'inline-flex items-center gap-1 px-2 py-1 rounded-md',
                    'text-xs text-gray-400 hover:text-red-600 hover:bg-red-50',
                    'transition-all duration-100',
                    'focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-red-400',
                    'disabled:opacity-40 disabled:cursor-not-allowed'
                  )}
                >
                  {deletingId === note.id ? <Spinner small /> : <TrashIcon />}
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function Empty() {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center mb-3">
        <NoteIcon />
      </div>
      <p className="text-sm font-medium text-gray-900 mb-1">No notes yet</p>
      <p className="text-xs text-gray-500">
        Capture context, reminders, or anything useful above.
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

function TrashIcon() {
  return (
    <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2.5 4h11M5.5 4V2.5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1V4M6.5 7v5M9.5 7v5M3.5 4l.5 9.5a1 1 0 0 0 1 .5h6a1 1 0 0 0 1-.5l.5-9.5" />
    </svg>
  )
}

function NoteIcon() {
  return (
    <svg className="w-4 h-4 text-gray-400" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 2H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V6L9 2Z" />
      <path d="M9 2v4h4M5 9h6M5 11.5h4" />
    </svg>
  )
}

function Spinner({ small }: { small?: boolean }) {
  return (
    <svg
      className={cn('animate-spin', small ? 'w-3 h-3' : 'w-4 h-4')}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  )
}
