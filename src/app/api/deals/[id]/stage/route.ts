import { NextRequest } from 'next/server'
import prisma from '@/lib/db'
import { getAuthUser } from '@/lib/auth'
import { DealStage } from '@/generated/prisma'

const STAGE_PROBABILITY: Record<DealStage, number> = {
  LEAD: 10,
  QUALIFIED: 25,
  PROPOSAL: 50,
  NEGOTIATION: 75,
  WON: 100,
  LOST: 0,
}

export async function PATCH(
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

  let body: { stage?: DealStage }
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const { stage } = body

  if (!stage || !(stage in STAGE_PROBABILITY)) {
    return Response.json(
      {
        error: 'stage is required and must be one of: LEAD, QUALIFIED, PROPOSAL, NEGOTIATION, WON, LOST',
      },
      { status: 400 }
    )
  }

  try {
    const deal = await prisma.deal.update({
      where: { id },
      data: {
        stage,
        probability: STAGE_PROBABILITY[stage],
      },
    })

    return Response.json(deal)
  } catch (error) {
    console.error('[PATCH /api/deals/[id]/stage]', error)
    return Response.json({ error: 'Failed to update deal stage' }, { status: 500 })
  }
}
