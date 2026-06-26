import { PrismaClient } from '../src/generated/prisma/client'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
import path from 'path'
import bcrypt from 'bcryptjs'

const dbPath = path.resolve(__dirname, '../dev.db')
const prisma = new PrismaClient({ adapter: new PrismaBetterSqlite3({ url: dbPath }) })

async function main() {
  // Admin user
  const hashedPassword = await bcrypt.hash('Admin123!', 10)
  const admin = await prisma.user.create({
    data: {
      email: 'admin@nexuscrm.com',
      password: hashedPassword,
      name: 'Admin User',
      role: 'ADMIN',
    },
  })

  // Companies
  const acme = await prisma.company.create({
    data: {
      name: 'Acme Corp',
      industry: 'Technology',
      size: 'ENTERPRISE',
      website: 'https://acme.com',
      email: 'info@acme.com',
    },
  })

  const startup = await prisma.company.create({
    data: {
      name: 'StartupXYZ',
      industry: 'SaaS',
      size: 'STARTUP',
      website: 'https://startupxyz.io',
    },
  })

  const mega = await prisma.company.create({
    data: {
      name: 'MegaCorp Inc',
      industry: 'Finance',
      size: 'LARGE',
      email: 'contact@megacorp.com',
    },
  })

  // Contacts
  const sarah = await prisma.contact.create({
    data: {
      firstName: 'Sarah',
      lastName: 'Johnson',
      email: 'sarah@acme.com',
      position: 'CTO',
      status: 'CUSTOMER',
      companyId: acme.id,
      ownerId: admin.id,
    },
  })

  const mike = await prisma.contact.create({
    data: {
      firstName: 'Mike',
      lastName: 'Chen',
      email: 'mike@startupxyz.io',
      position: 'CEO',
      status: 'ACTIVE',
      companyId: startup.id,
      ownerId: admin.id,
    },
  })

  const emma = await prisma.contact.create({
    data: {
      firstName: 'Emma',
      lastName: 'Davis',
      email: 'emma@megacorp.com',
      position: 'VP Sales',
      status: 'LEAD',
      companyId: mega.id,
      ownerId: admin.id,
    },
  })

  const carlos = await prisma.contact.create({
    data: {
      firstName: 'Carlos',
      lastName: 'Rodriguez',
      email: 'carlos@gmail.com',
      status: 'LEAD',
      ownerId: admin.id,
    },
  })

  await prisma.contact.create({
    data: {
      firstName: 'Lisa',
      lastName: 'Wong',
      email: 'lisa@acme.com',
      position: 'Director',
      status: 'CUSTOMER',
      companyId: acme.id,
      ownerId: admin.id,
    },
  })

  // Deals
  const deal1 = await prisma.deal.create({
    data: {
      title: 'Acme Enterprise License',
      value: 120000,
      stage: 'PROPOSAL',
      probability: 60,
      contactId: sarah.id,
      companyId: acme.id,
      ownerId: admin.id,
    },
  })

  await prisma.deal.create({
    data: {
      title: 'StartupXYZ Growth Plan',
      value: 24000,
      stage: 'QUALIFIED',
      probability: 40,
      contactId: mike.id,
      companyId: startup.id,
      ownerId: admin.id,
    },
  })

  const deal3 = await prisma.deal.create({
    data: {
      title: 'MegaCorp Data Suite',
      value: 85000,
      stage: 'NEGOTIATION',
      probability: 75,
      contactId: emma.id,
      companyId: mega.id,
      ownerId: admin.id,
    },
  })

  await prisma.deal.create({
    data: {
      title: 'Carlos Personal Account',
      value: 5000,
      stage: 'LEAD',
      probability: 10,
      contactId: carlos.id,
      ownerId: admin.id,
    },
  })

  // Tasks
  await prisma.task.create({
    data: {
      title: 'Follow up with Sarah on proposal',
      priority: 'HIGH',
      status: 'PENDING',
      assigneeId: admin.id,
      contactId: sarah.id,
      dealId: deal1.id,
      dueDate: new Date(Date.now() + 2 * 24 * 3600 * 1000),
    },
  })

  await prisma.task.create({
    data: {
      title: 'Schedule demo for MegaCorp',
      priority: 'URGENT',
      status: 'IN_PROGRESS',
      assigneeId: admin.id,
      contactId: emma.id,
    },
  })

  await prisma.task.create({
    data: {
      title: 'Send pricing sheet to Mike',
      priority: 'MEDIUM',
      status: 'PENDING',
      assigneeId: admin.id,
      contactId: mike.id,
    },
  })

  // Activities
  await prisma.activity.create({
    data: {
      type: 'CALL',
      subject: 'Discovery call with Sarah',
      description: 'Discussed requirements for enterprise package',
      userId: admin.id,
      contactId: sarah.id,
    },
  })

  await prisma.activity.create({
    data: {
      type: 'EMAIL',
      subject: 'Proposal sent to MegaCorp',
      userId: admin.id,
      contactId: emma.id,
      dealId: deal3.id,
    },
  })
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect()
  })
