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

  const activities = await prisma.activity.findMany({
    where: { contactId: id },
    orderBy: { date: 'desc' },
  })

  return Response.json(activities)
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
  const { type, subject, description } = body

  if (!type || !subject) {
    return Response.json({ error: 'type and subject are required' }, { status: 400 })
  }

  const activity = await prisma.activity.create({
    data: {
      type,
      subject,
      description: description ?? null,
      date: new Date(),
      contactId: id,
      userId: user.userId,
    },
  })

  return Response.json(activity, { status: 201 })
}
