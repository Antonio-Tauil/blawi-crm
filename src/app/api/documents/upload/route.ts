import { type NextRequest } from 'next/server'
import { writeFile, mkdir } from 'fs/promises'
import path from 'path'
import prisma from '@/lib/db'
import { getAuthUser } from '@/lib/auth'
import { DocumentCategory } from '@/generated/prisma'

export async function POST(request: NextRequest) {
  const user = await getAuthUser(request)
  if (!user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const formData = await request.formData()

  const file = formData.get('file') as File | null
  if (!file) {
    return Response.json({ error: 'No file provided' }, { status: 400 })
  }

  const category = (formData.get('category') as DocumentCategory | null) ?? DocumentCategory.OTHER
  const contactId = formData.get('contactId') as string | null
  const companyId = formData.get('companyId') as string | null
  const dealId = formData.get('dealId') as string | null

  // Build unique filename: uuid + original extension
  const originalName = file.name
  const ext = path.extname(originalName)
  const uniqueName = `${crypto.randomUUID()}${ext}`
  const relativePath = `uploads/${uniqueName}`
  const uploadsDir = path.join(process.cwd(), 'public', 'uploads')
  const fullPath = path.join(uploadsDir, uniqueName)

  // Ensure uploads directory exists
  await mkdir(uploadsDir, { recursive: true })

  // Write file to disk
  const buffer = Buffer.from(await file.arrayBuffer())
  await writeFile(fullPath, buffer)

  // Extract text content for plain-text files
  let content: string | null = null
  if (file.type === 'text/plain' || ext === '.txt') {
    content = buffer.toString('utf-8')
  }

  // Verify referenced entities exist before linking
  if (contactId) {
    const contact = await prisma.contact.findUnique({ where: { id: contactId } })
    if (!contact) {
      return Response.json({ error: 'Contact not found' }, { status: 404 })
    }
  }
  if (companyId) {
    const company = await prisma.company.findUnique({ where: { id: companyId } })
    if (!company) {
      return Response.json({ error: 'Company not found' }, { status: 404 })
    }
  }
  if (dealId) {
    const deal = await prisma.deal.findUnique({ where: { id: dealId } })
    if (!deal) {
      return Response.json({ error: 'Deal not found' }, { status: 404 })
    }
  }

  const document = await prisma.document.create({
    data: {
      name: originalName,
      originalName,
      mimeType: file.type || 'application/octet-stream',
      size: file.size,
      path: relativePath,
      content,
      category,
      uploadedById: user.userId,
    },
    include: {
      uploadedBy: {
        select: { id: true, name: true, email: true, avatar: true },
      },
    },
  })

  return Response.json({ document }, { status: 201 })
}
