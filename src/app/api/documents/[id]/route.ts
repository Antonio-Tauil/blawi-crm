import { type NextRequest } from 'next/server'
import { unlink } from 'fs/promises'
import path from 'path'
import prisma from '@/lib/db'
import { getAuthUser } from '@/lib/auth'
import { DocumentCategory } from '@/generated/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getAuthUser(request)
  if (!user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params

  const document = await prisma.document.findUnique({
    where: { id },
    include: {
      uploadedBy: {
        select: { id: true, name: true, email: true, avatar: true },
      },
    },
  })

  if (!document) {
    return Response.json({ error: 'Document not found' }, { status: 404 })
  }

  return Response.json({ document })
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

  const existing = await prisma.document.findUnique({ where: { id } })
  if (!existing) {
    return Response.json({ error: 'Document not found' }, { status: 404 })
  }

  const body = await request.json()
  const { name, category } = body as { name?: string; category?: DocumentCategory }

  const document = await prisma.document.update({
    where: { id },
    data: {
      ...(name !== undefined && { name }),
      ...(category !== undefined && { category }),
    },
    include: {
      uploadedBy: {
        select: { id: true, name: true, email: true, avatar: true },
      },
    },
  })

  return Response.json({ document })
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

  const document = await prisma.document.findUnique({ where: { id } })
  if (!document) {
    return Response.json({ error: 'Document not found' }, { status: 404 })
  }

  // Delete the physical file
  try {
    const filePath = path.join(process.cwd(), 'public', document.path)
    await unlink(filePath)
  } catch {
    // File may already be missing — continue with DB deletion
  }

  await prisma.document.delete({ where: { id } })

  return Response.json({ success: true })
}
