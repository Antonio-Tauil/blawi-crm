import { SignJWT, jwtVerify } from 'jose'

export type JWTPayload = {
  userId: string
  email: string
  name: string
  role: string
}

const JWT_SECRET = process.env.JWT_SECRET ?? 'crm-secret-key-change-in-production'
const secret = new TextEncoder().encode(JWT_SECRET)

export async function signToken(payload: JWTPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secret)
}

export async function verifyToken(token: string): Promise<JWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secret)
    return payload as unknown as JWTPayload
  } catch {
    return null
  }
}

export async function getAuthUser(request: Request): Promise<JWTPayload | null> {
  // Try Authorization header first
  const authHeader = request.headers.get('Authorization')
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice(7)
    return verifyToken(token)
  }

  // Fall back to cookie named 'token'
  const cookieHeader = request.headers.get('cookie')
  if (cookieHeader) {
    const cookies = Object.fromEntries(
      cookieHeader.split(';').map((c) => {
        const [key, ...rest] = c.trim().split('=')
        return [key.trim(), rest.join('=')]
      })
    )
    const token = cookies['token']
    if (token) {
      return verifyToken(token)
    }
  }

  return null
}
