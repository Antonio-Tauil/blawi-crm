import { type NextRequest } from 'next/server'
import prisma from '@/lib/db'
import { getAuthUser } from '@/lib/auth'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getAuthUser(request)
  if (!user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params

  const contact = await prisma.contact.findUnique({ where: { id } })
  if (!contact) {
    return Response.json({ error: 'Contact not found' }, { status: 404 })
  }

  const notes = await prisma.note.findMany({
    where: { contactId: id },
    orderBy: { createdAt: 'desc' },
  })

  return Response.json(notes)
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getAuthUser(request)
  if (!user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params

  const contact = await prisma.contact.findUnique({ where: { id } })
  if (!contact) {
    return Response.json({ error: 'Contact not found' }, { status: 404 })
  }

  const body = await request.json()
  const { content } = body

  if (!content) {
    return Response.json({ error: 'content is required' }, { status: 400 })
  }

  const note = await prisma.note.create({
    data: {
      content,
      contactId: id,
    },
  })

  return Response.json(note, { status: 201 })
}
