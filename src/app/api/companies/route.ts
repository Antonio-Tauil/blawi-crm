import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { getAuthUser } from '@/lib/auth'
import type { CompanySize } from '@/generated/prisma'

export async function GET(req: Request) {
  const user = await getAuthUser(req)
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const search = searchParams.get('search') ?? ''
  const industry = searchParams.get('industry') ?? ''
  const page = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10))
  const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') ?? '20', 10)))
  const skip = (page - 1) * limit

  const where = {
    ...(search
      ? {
          name: {
            contains: search,
          },
        }
      : {}),
    ...(industry ? { industry } : {}),
  }

  const [companies, total] = await Promise.all([
    prisma.company.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: {
            contacts: true,
            deals: true,
          },
        },
      },
    }),
    prisma.company.count({ where }),
  ])

  const totalPages = Math.ceil(total / limit)

  return NextResponse.json({ companies, total, page, totalPages })
}

export async function POST(req: Request) {
  const user = await getAuthUser(req)
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let body: {
    name?: string
    industry?: string
    website?: string
    phone?: string
    email?: string
    address?: string
    size?: CompanySize
  }

  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const { name, industry, website, phone, email, address, size } = body

  if (!name || typeof name !== 'string' || name.trim() === '') {
    return NextResponse.json({ error: 'name is required' }, { status: 422 })
  }

  const company = await prisma.company.create({
    data: {
      name: name.trim(),
      industry: industry ?? null,
      website: website ?? null,
      phone: phone ?? null,
      email: email ?? null,
      address: address ?? null,
      size: size ?? null,
    },
    include: {
      _count: {
        select: {
          contacts: true,
          deals: true,
        },
      },
    },
  })

  return NextResponse.json({ company }, { status: 201 })
}
