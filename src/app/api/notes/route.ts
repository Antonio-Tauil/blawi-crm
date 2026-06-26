import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { getAuthUser } from '@/lib/auth'

export async function GET(req: Request) {
  const user = await getAuthUser(req)
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const contactId = searchParams.get('contactId') ?? undefined
  const companyId = searchParams.get('companyId') ?? undefined
  const dealId = searchParams.get('dealId') ?? undefined

  const notes = await prisma.note.findMany({
    where: {
      ...(contactId ? { contactId } : {}),
      ...(companyId ? { companyId } : {}),
      ...(dealId ? { dealId } : {}),
    },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json(notes)
}

export async function POST(req: Request) {
  const user = await getAuthUser(req)
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json()
  const { content, contactId, companyId, dealId } = body

  if (!content || typeof content !== 'string' || content.trim() === '') {
    return NextResponse.json({ error: 'content is required' }, { status: 400 })
  }

  const note = await prisma.note.create({
    data: {
      content: content.trim(),
      ...(contactId ? { contactId } : {}),
      ...(companyId ? { companyId } : {}),
      ...(dealId ? { dealId } : {}),
    },
  })

  return NextResponse.json(note, { status: 201 })
}
