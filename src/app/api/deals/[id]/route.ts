import { NextRequest } from 'next/server'
import prisma from '@/lib/db'
import { getAuthUser } from '@/lib/auth'
import { DealStage } from '@/generated/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getAuthUser(request)
  if (!user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params

  const deal = await prisma.deal.findUnique({
    where: { id },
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
      owner: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          avatar: true,
          createdAt: true,
          updatedAt: true,
        },
      },
      tasks: {
        orderBy: { createdAt: 'desc' },
      },
      activities: {
        orderBy: { date: 'desc' },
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

  if (!deal) {
    return Response.json({ error: 'Deal not found' }, { status: 404 })
  }

  return Response.json(deal)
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

  const existing = await prisma.deal.findUnique({ where: { id } })
  if (!existing) {
    return Response.json({ error: 'Deal not found' }, { status: 404 })
  }

  let body: {
    title?: string
    value?: number
    stage?: DealStage
    probability?: number
    closeDate?: string | null
    contactId?: string | null
    companyId?: string | null
  }

  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  try {
    const deal = await prisma.deal.update({
      where: { id },
      data: {
        ...(body.title !== undefined && { title: body.title.trim() }),
        ...(body.value !== undefined && { value: body.value }),
        ...(body.stage !== undefined && { stage: body.stage }),
        ...(body.probability !== undefined && { probability: body.probability }),
        ...(body.closeDate !== undefined && {
          closeDate: body.closeDate ? new Date(body.closeDate) : null,
        }),
        ...(body.contactId !== undefined && { contactId: body.contactId }),
        ...(body.companyId !== undefined && { companyId: body.companyId }),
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
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            avatar: true,
            createdAt: true,
            updatedAt: true,
          },
        },
      },
    })

    return Response.json(deal)
  } catch (error) {
    console.error('[PUT /api/deals/[id]]', error)
    return Response.json({ error: 'Failed to update deal' }, { status: 500 })
  }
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

  const existing = await prisma.deal.findUnique({ where: { id } })
  if (!existing) {
    return Response.json({ error: 'Deal not found' }, { status: 404 })
  }

  try {
    await prisma.deal.delete({ where: { id } })
    return Response.json({ success: true })
  } catch (error) {
    console.error('[DELETE /api/deals/[id]]', error)
    return Response.json({ error: 'Failed to delete deal' }, { status: 500 })
  }
}
