import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { getAuthUser } from '@/lib/auth'
import { Priority, TaskStatus } from '@/generated/prisma'

export async function GET(req: Request) {
  const user = await getAuthUser(req)
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const status = searchParams.get('status') as TaskStatus | null
  const priority = searchParams.get('priority') as Priority | null
  const assigneeId = searchParams.get('assigneeId')
  const contactId = searchParams.get('contactId')
  const dealId = searchParams.get('dealId')
  const page = parseInt(searchParams.get('page') ?? '1', 10)
  const limit = parseInt(searchParams.get('limit') ?? '20', 10)
  const skip = (page - 1) * limit

  const where = {
    ...(status && { status }),
    ...(priority && { priority }),
    ...(assigneeId && { assigneeId }),
    ...(contactId && { contactId }),
    ...(dealId && { dealId }),
  }

  const [tasks, total] = await Promise.all([
    prisma.task.findMany({
      where,
      include: {
        contact: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
        deal: {
          select: { id: true, title: true, stage: true },
        },
        assignee: {
          select: { id: true, name: true, email: true, avatar: true },
        },
      },
      orderBy: [
        { dueDate: 'asc' },
        { createdAt: 'desc' },
      ],
      skip,
      take: limit,
    }),
    prisma.task.count({ where }),
  ])

  return NextResponse.json({
    data: tasks,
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
    title: string
    description?: string
    dueDate?: string
    priority?: Priority
    contactId?: string
    dealId?: string
  }

  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const { title, description, dueDate, priority, contactId, dealId } = body

  if (!title || typeof title !== 'string' || title.trim() === '') {
    return NextResponse.json({ error: 'title is required' }, { status: 400 })
  }

  const task = await prisma.task.create({
    data: {
      title: title.trim(),
      description: description ?? null,
      dueDate: dueDate ? new Date(dueDate) : null,
      priority: priority ?? 'MEDIUM',
      status: 'PENDING',
      contactId: contactId ?? null,
      dealId: dealId ?? null,
      assigneeId: user.userId,
    },
    include: {
      contact: {
        select: { id: true, firstName: true, lastName: true, email: true },
      },
      deal: {
        select: { id: true, title: true, stage: true },
      },
      assignee: {
        select: { id: true, name: true, email: true, avatar: true },
      },
    },
  })

  return NextResponse.json({ data: task }, { status: 201 })
}
