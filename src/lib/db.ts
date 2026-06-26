import { PrismaClient } from '@/generated/prisma'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
import path from 'path'

const rawUrl = process.env.DATABASE_URL ?? 'file:./prisma/dev.db'
const dbPath = rawUrl.replace('file:', '')
const resolvedPath = path.isAbsolute(dbPath) ? dbPath : path.resolve(process.cwd(), dbPath)

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined }

const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({ adapter: new PrismaBetterSqlite3({ url: resolvedPath }) })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

export default prisma
