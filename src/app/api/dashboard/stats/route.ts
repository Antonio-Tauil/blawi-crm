import { type NextRequest } from 'next/server'
import prisma from '@/lib/db'
import { getAuthUser } from '@/lib/auth'

export async function GET(request: NextRequest) {
  const user = await getAuthUser(request)
  if (!user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const [
    totalContacts,
    totalCompanies,
    totalDeals,
    totalTasks,
    wonDealsAgg,
    recentContacts,
    recentDeals,
    dealsByStageRaw,
    tasksByStatusRaw,
  ] = await Promise.all([
    prisma.contact.count(),
    prisma.company.count(),
    prisma.deal.count(),
    prisma.task.count(),
    prisma.deal.aggregate({
      where: { stage: 'WON' },
      _count: { id: true },
      _sum: { value: true },
    }),
    prisma.contact.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        status: true,
        createdAt: true,
        company: { select: { id: true, name: true } },
      },
    }),
    prisma.deal.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: {
        id: true,
        title: true,
        value: true,
        stage: true,
        probability: true,
        createdAt: true,
        contact: {
          select: { id: true, firstName: true, lastName: true },
        },
        company: { select: { id: true, name: true } },
      },
    }),
    prisma.deal.groupBy({
      by: ['stage'],
      _count: { id: true },
    }),
    prisma.task.groupBy({
      by: ['status'],
      _count: { id: true },
    }),
  ])

  const wonDeals = wonDealsAgg._count.id
  const totalRevenue = wonDealsAgg._sum.value ?? 0

  const dealsByStage = Object.fromEntries(
    dealsByStageRaw.map((row) => [row.stage, row._count.id])
  )

  const tasksByStatus = Object.fromEntries(
    tasksByStatusRaw.map((row) => [row.status, row._count.id])
  )

  return Response.json({
    totalContacts,
    totalCompanies,
    totalDeals,
    totalTasks,
    wonDeals,
    totalRevenue,
    recentContacts,
    recentDeals,
    dealsByStage,
    tasksByStatus,
  })
}
