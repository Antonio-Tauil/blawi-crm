import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { getAuthUser } from '@/lib/auth'

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getAuthUser(req)
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params
  const body = await req.json()
  const { content } = body

  if (!content || typeof content !== 'string' || content.trim() === '') {
    return NextResponse.json({ error: 'content is required' }, { status: 400 })
  }

  const existing = await prisma.note.findUnique({ where: { id } })
  if (!existing) {
    return NextResponse.json({ error: 'Note not found' }, { status: 404 })
  }

  const note = await prisma.note.update({
    where: { id },
    data: { content: content.trim() },
  })

  return NextResponse.json(note)
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getAuthUser(req)
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params

  const existing = await prisma.note.findUnique({ where: { id } })
  if (!existing) {
    return NextResponse.json({ error: 'Note not found' }, { status: 404 })
  }

  await prisma.note.delete({ where: { id } })

  return new NextResponse(null, { status: 204 })
}
