'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import NotesList from '@/components/notes/NotesList'
import type { Note } from '@/types'

interface CompanyNotesPanelProps {
  companyId: string
  notes: Note[]
}

export default function CompanyNotesPanel({ companyId, notes: initialNotes }: CompanyNotesPanelProps) {
  const router = useRouter()
  const [notes, setNotes] = useState<Note[]>(initialNotes)

  async function handleAdd(content: string) {
    const res = await fetch('/api/notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content, companyId }),
    })
    if (!res.ok) {
      const json = await res.json().catch(() => ({}))
      throw new Error(json.error ?? 'Failed to add note')
    }
    const note = await res.json()
    setNotes((prev) => [note, ...prev])
    router.refresh()
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/notes/${id}`, { method: 'DELETE' })
    if (!res.ok) {
      const json = await res.json().catch(() => ({}))
      throw new Error(json.error ?? 'Failed to delete note')
    }
    setNotes((prev) => prev.filter((n) => n.id !== id))
    router.refresh()
  }

  return (
    <NotesList
      notes={notes}
      onAdd={handleAdd}
      onDelete={handleDelete}
    />
  )
}
