import { cookies } from 'next/headers'
import prisma from '@/lib/db'
import { verifyToken } from '@/lib/auth'

export async function GET() {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get('token')?.value

    if (!token) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const payload = await verifyToken(token)

    if (!payload) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    })

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 })
    }

    return Response.json({ user })
  } catch (error) {
    console.error('[me] error:', error)
    return Response.json({ error: 'Internal server error' }, { status: 500 })
  }
}
