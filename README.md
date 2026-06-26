# Quoota CRM

A production-ready CRM (Customer Relationship Management) application built with Next.js 16, Prisma 7, and SQLite. Designed as a complete, deployable system for managing contacts, companies, deals, tasks, and documents.

![Next.js](https://img.shields.io/badge/Next.js-16.2-black?logo=next.js)
![Prisma](https://img.shields.io/badge/Prisma-7.8-2D3748?logo=prisma)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-38BDF8?logo=tailwindcss)

## Features

- **Contacts** — Full contact management with status tracking, company association, notes, activities, and linked documents
- **Companies** — Company profiles with size/industry classification, contact roster, and deal pipeline
- **Deals** — Kanban board with drag-and-drop stage management (Lead → Qualified → Proposal → Negotiation → Won/Lost), value tracking
- **Tasks** — Priority-based task list with assignees, due dates, and contact/deal associations
- **Documents** — File upload and storage (PDF, Word, images, etc.) with category tagging and entity linking
- **Dashboard** — Stats overview, pipeline chart, contacts chart, recent activity feed
- **Authentication** — JWT-based auth with httpOnly cookies, bcrypt password hashing, role-based access (Admin / Manager / Agent)

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 App Router (Turbopack) |
| Language | TypeScript 5 |
| Database | SQLite via `better-sqlite3` |
| ORM | Prisma 7 with driver adapter |
| Styling | Tailwind CSS v4 |
| Auth | `jose` JWT + `bcryptjs` |
| Charts | Recharts |
| Kanban DnD | @dnd-kit/core |
| Icons | Lucide React |

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/quoota-crm.git
cd quoota-crm

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env
# Edit .env and set a secure JWT_SECRET

# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate deploy

# Seed with demo data
npm run seed

# Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and log in with the demo account:

| Field | Value |
|---|---|
| Email | `admin@nexuscrm.com` |
| Password | `Admin123!` |

## Project Structure

```
src/
├── app/
│   ├── (auth)/          # Login & register pages
│   ├── (crm)/           # All authenticated CRM pages
│   │   ├── dashboard/
│   │   ├── contacts/
│   │   ├── companies/
│   │   ├── deals/       # Kanban board
│   │   ├── tasks/
│   │   └── documents/
│   └── api/             # REST API routes
├── components/
│   ├── ui/              # Reusable primitives (Button, Badge, Modal, etc.)
│   ├── layout/          # Sidebar, Header, StatsCard
│   ├── contacts/        # Contact-specific components
│   ├── companies/
│   ├── deals/           # KanbanBoard, KanbanCard
│   ├── tasks/
│   ├── documents/
│   └── dashboard/       # Charts
├── lib/
│   ├── db.ts            # Prisma singleton
│   ├── auth.ts          # JWT helpers
│   └── utils.ts         # Formatting utilities
└── types/               # TypeScript type definitions
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/login` | Authenticate user |
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/logout` | Clear session |
| GET | `/api/auth/me` | Current user |
| GET/POST | `/api/contacts` | List / create contacts |
| GET/PUT/DELETE | `/api/contacts/:id` | Contact detail |
| GET/POST | `/api/companies` | List / create companies |
| GET/PUT/DELETE | `/api/companies/:id` | Company detail |
| GET/POST | `/api/deals` | List / create deals |
| GET/PUT/DELETE | `/api/deals/:id` | Deal detail |
| PATCH | `/api/deals/:id/stage` | Move deal stage |
| GET/POST | `/api/tasks` | List / create tasks |
| GET/PUT/DELETE | `/api/tasks/:id` | Task detail |
| POST | `/api/documents/upload` | Upload file |
| GET | `/api/documents` | List documents |
| GET/DELETE | `/api/documents/:id` | Document detail |
| GET | `/api/dashboard/stats` | Dashboard metrics |

## Environment Variables

| Variable | Description |
|---|---|
| `DATABASE_URL` | SQLite path, e.g. `file:./dev.db` |
| `JWT_SECRET` | Secret key for signing JWTs (min 32 chars in production) |
| `NEXT_PUBLIC_APP_NAME` | App name displayed in the UI |

## License

MIT
