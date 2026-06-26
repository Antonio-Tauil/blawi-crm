import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { getAuthUser } from '@/lib/auth'
import type { CompanySize } from '@/generated/prisma'

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getAuthUser(req)
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params

  const company = await prisma.company.findUnique({
    where: { id },
    include: {
      contacts: {
        take: 5,
        orderBy: { createdAt: 'desc' },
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
      deals: {
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          title: true,
          value: true,
          stage: true,
          probability: true,
          closeDate: true,
        },
      },
      documents: {
        include: {
          document: true,
        },
        orderBy: {
          document: { createdAt: 'desc' },
        },
      },
      notes: {
        orderBy: { createdAt: 'desc' },
      },
      _count: {
        select: {
          contacts: true,
          deals: true,
          documents: true,
          notes: true,
        },
      },
    },
  })

  if (!company) {
    return NextResponse.json({ error: 'Company not found' }, { status: 404 })
  }

  return NextResponse.json({ company })
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getAuthUser(req)
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params

  let body: {
    name?: string
    industry?: string | null
    website?: string | null
    phone?: string | null
    email?: string | null
    address?: string | null
    size?: CompanySize | null
  }

  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const existing = await prisma.company.findUnique({ where: { id } })
  if (!existing) {
    return NextResponse.json({ error: 'Company not found' }, { status: 404 })
  }

  if (body.name !== undefined && (typeof body.name !== 'string' || body.name.trim() === '')) {
    return NextResponse.json({ error: 'name must be a non-empty string' }, { status: 422 })
  }

  const company = await prisma.company.update({
    where: { id },
    data: {
      ...(body.name !== undefined ? { name: body.name.trim() } : {}),
      ...(body.industry !== undefined ? { industry: body.industry } : {}),
      ...(body.website !== undefined ? { website: body.website } : {}),
      ...(body.phone !== undefined ? { phone: body.phone } : {}),
      ...(body.email !== undefined ? { email: body.email } : {}),
      ...(body.address !== undefined ? { address: body.address } : {}),
      ...(body.size !== undefined ? { size: body.size } : {}),
    },
    include: {
      _count: {
        select: {
          contacts: true,
          deals: true,
          documents: true,
          notes: true,
        },
      },
    },
  })

  return NextResponse.json({ company })
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getAuthUser(req)
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params

  const existing = await prisma.company.findUnique({ where: { id } })
  if (!existing) {
    return NextResponse.json({ error: 'Company not found' }, { status: 404 })
  }

  await prisma.company.delete({ where: { id } })

  return NextResponse.json({ success: true })
}
