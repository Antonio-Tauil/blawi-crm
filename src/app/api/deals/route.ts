import { NextRequest } from 'next/server'
import prisma from '@/lib/db'
import { getAuthUser } from '@/lib/auth'
import { DealStage } from '@/generated/prisma'

export async function GET(request: NextRequest) {
  const user = await getAuthUser(request)
  if (!user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const search = searchParams.get('search') ?? ''
  const stage = searchParams.get('stage') as DealStage | null
  const contactId = searchParams.get('contactId')
  const companyId = searchParams.get('companyId')
  const page = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10))
  const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') ?? '20', 10)))
  const skip = (page - 1) * limit

  const where = {
    ...(search && { title: { contains: search } }),
    ...(stage && { stage }),
    ...(contactId && { contactId }),
    ...(companyId && { companyId }),
  }

  const [deals, total] = await Promise.all([
    prisma.deal.findMany({
      where,
      include: {
        contact: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
            status: true,
            position: true,
          },
        },
        company: true,
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.deal.count({ where }),
  ])

  return Response.json({
    deals,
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

  let body: {
    title?: string
    value?: number
    stage?: DealStage
    probability?: number
    closeDate?: string
    contactId?: string
    companyId?: string
  }

  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const { title, value, stage, probability, closeDate, contactId, companyId } = body

  if (!title || typeof title !== 'string' || title.trim() === '') {
    return Response.json({ error: 'title is required' }, { status: 400 })
  }

  try {
    const deal = await prisma.deal.create({
      data: {
        title: title.trim(),
        value: value ?? 0,
        stage: stage ?? 'LEAD',
        probability: probability ?? 10,
        closeDate: closeDate ? new Date(closeDate) : null,
        contactId: contactId ?? null,
        companyId: companyId ?? null,
        ownerId: user.userId,
      },
      include: {
        contact: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
            status: true,
            position: true,
          },
        },
        company: true,
      },
    })

    return Response.json(deal, { status: 201 })
  } catch (error) {
    console.error('[POST /api/deals]', error)
    return Response.json({ error: 'Failed to create deal' }, { status: 500 })
  }
}
