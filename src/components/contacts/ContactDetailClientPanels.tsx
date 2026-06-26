'use client'

import { useRouter } from 'next/navigation'
import ActivityTimeline from './ActivityTimeline'
import NotesList from '@/components/notes/NotesList'
import type { Activity, Note } from '@/types'

/* ─── Activity panel ─────────────────────────────────────────────────────── */

interface ActivityPanelProps {
  activities: Activity[]
  contactId: string
}

export function ActivityPanel({ activities, contactId }: ActivityPanelProps) {
  const router = useRouter()

  function handleAdd() {
    router.push(`/contacts/${contactId}/edit#activity`)
  }

  return <ActivityTimeline activities={activities} onAdd={handleAdd} />
}

/* ─── Notes panel ────────────────────────────────────────────────────────── */

interface NotesPanelProps {
  notes: Note[]
  contactId: string
}

export function NotesPanel({ notes, contactId }: NotesPanelProps) {
  const router = useRouter()

  async function handleAdd(content: string) {
    const res = await fetch('/api/notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content, contactId }),
    })
    if (!res.ok) throw new Error('Failed to add note')
    router.refresh()
  }

  async function handleDelete(noteId: string) {
    const res = await fetch(`/api/notes/${noteId}`, { method: 'DELETE' })
    if (!res.ok) throw new Error('Failed to delete note')
    router.refresh()
  }

  return <NotesList notes={notes} onAdd={handleAdd} onDelete={handleDelete} />
}
