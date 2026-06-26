import { type NextRequest } from 'next/server'
import prisma from '@/lib/db'
import { getAuthUser } from '@/lib/auth'

export async function GET(request: NextRequest) {
  const user = await getAuthUser(request)
  if (!user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const searchParams = request.nextUrl.searchParams
  const search = searchParams.get('search') ?? ''
  const status = searchParams.get('status') ?? ''
  const page = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10))
  const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') ?? '20', 10)))
  const skip = (page - 1) * limit

  const where: Record<string, unknown> = {}

  if (search) {
    where.OR = [
      { firstName: { contains: search } },
      { lastName: { contains: search } },
      { email: { contains: search } },
    ]
  }

  if (status) {
    where.status = status
  }

  const [contacts, total] = await Promise.all([
    prisma.contact.findMany({
      where,
      include: { company: true },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.contact.count({ where }),
  ])

  return Response.json({
    contacts,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  })
}

export async function POST(request: NextRequest) {
  const user = await getAuthUser(request)
  if (!user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const { firstName, lastName, email, phone, position, status, companyId } = body

  if (!firstName || !lastName) {
    return Response.json({ error: 'firstName and lastName are required' }, { status: 400 })
  }

  const contact = await prisma.contact.create({
    data: {
      firstName,
      lastName,
      email: email ?? null,
      phone: phone ?? null,
      position: position ?? null,
      status: status ?? 'LEAD',
      companyId: companyId ?? null,
      ownerId: user.userId,
    },
    include: { company: true },
  })

  return Response.json(contact, { status: 201 })
}
