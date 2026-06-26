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

  const contact = await prisma.contact.findUnique({
    where: { id },
    include: {
      company: true,
      deals: {
        orderBy: { createdAt: 'desc' },
      },
      tasks: {
        orderBy: { createdAt: 'desc' },
      },
      activities: {
        orderBy: { date: 'desc' },
        take: 10,
      },
      documents: {
        include: { document: true },
        orderBy: { document: { createdAt: 'desc' } },
      },
      notes: {
        orderBy: { createdAt: 'desc' },
      },
    },
  })

  if (!contact) {
    return Response.json({ error: 'Contact not found' }, { status: 404 })
  }

  return Response.json(contact)
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getAuthUser(request)
  if (!user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params

  const existing = await prisma.contact.findUnique({ where: { id } })
  if (!existing) {
    return Response.json({ error: 'Contact not found' }, { status: 404 })
  }

  const body = await request.json()
  const { firstName, lastName, email, phone, position, status, companyId } = body

  const contact = await prisma.contact.update({
    where: { id },
    data: {
      ...(firstName !== undefined && { firstName }),
      ...(lastName !== undefined && { lastName }),
      ...(email !== undefined && { email }),
      ...(phone !== undefined && { phone }),
      ...(position !== undefined && { position }),
      ...(status !== undefined && { status }),
      ...(companyId !== undefined && { companyId }),
    },
    include: { company: true },
  })

  return Response.json(contact)
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getAuthUser(request)
  if (!user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params

  const existing = await prisma.contact.findUnique({ where: { id } })
  if (!existing) {
    return Response.json({ error: 'Contact not found' }, { status: 404 })
  }

  await prisma.contact.delete({ where: { id } })

  return new Response(null, { status: 204 })
}
