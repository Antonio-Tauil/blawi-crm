import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { getAuthUser } from '@/lib/auth'
import { ActivityType } from '@/generated/prisma'

export async function GET(req: Request) {
  const user = await getAuthUser(req)
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const type = searchParams.get('type') as ActivityType | null
  const contactId = searchParams.get('contactId')
  const dealId = searchParams.get('dealId')
  const userId = searchParams.get('userId')
  const page = parseInt(searchParams.get('page') ?? '1', 10)
  const limit = parseInt(searchParams.get('limit') ?? '20', 10)
  const skip = (page - 1) * limit

  const where = {
    ...(type && { type }),
    ...(contactId && { contactId }),
    ...(dealId && { dealId }),
    ...(userId && { userId }),
  }

  const [activities, total] = await Promise.all([
    prisma.activity.findMany({
      where,
      include: {
        contact: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
        deal: {
          select: { id: true, title: true, stage: true },
        },
        user: {
          select: { id: true, name: true, email: true, avatar: true },
        },
      },
      orderBy: { date: 'desc' },
      skip,
      take: limit,
    }),
    prisma.activity.count({ where }),
  ])

  return NextResponse.json({
    data: activities,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  })
}

export async function POST(req: Request) {
  const user = await getAuthUser(req)
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let body: {
    type: ActivityType
    subject: string
    description?: string
    date?: string
    contactId?: string
    dealId?: string
  }

  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const { type, subject, description, date, contactId, dealId } = body

  if (!type) {
    return NextResponse.json({ error: 'type is required' }, { status: 400 })
  }

  if (!subject || typeof subject !== 'string' || subject.trim() === '') {
    return NextResponse.json({ error: 'subject is required' }, { status: 400 })
  }

  const activity = await prisma.activity.create({
    data: {
      type,
      subject: subject.trim(),
      description: description ?? null,
      date: date ? new Date(date) : new Date(),
      contactId: contactId ?? null,
      dealId: dealId ?? null,
      userId: user.userId,
    },
    include: {
      contact: {
        select: { id: true, firstName: true, lastName: true, email: true },
      },
      deal: {
        select: { id: true, title: true, stage: true },
      },
      user: {
        select: { id: true, name: true, email: true, avatar: true },
      },
    },
  })

  return NextResponse.json({ data: activity }, { status: 201 })
}
