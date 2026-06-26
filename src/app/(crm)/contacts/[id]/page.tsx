import { notFound } from 'next/navigation'
import Link from 'next/link'
import prisma from '@/lib/db'
import { getInitials, getStatusColor, getDealStageColor, getPriorityColor, formatDate, formatCurrency } from '@/lib/utils'
import { ActivityPanel, NotesPanel } from '@/components/contacts/ContactDetailClientPanels'
import type { Metadata } from 'next'

/* ─── Types ──────────────────────────────────────────────────────────────── */

interface ContactPageProps {
  params: Promise<{ id: string }>
}

/* ─── Metadata ───────────────────────────────────────────────────────────── */

export async function generateMetadata({ params }: ContactPageProps): Promise<Metadata> {
  const { id } = await params
  const contact = await prisma.contact.findUnique({
    where: { id },
    select: { firstName: true, lastName: true },
  })
  if (!contact) return { title: 'Contact not found' }
  return { title: `${contact.firstName} ${contact.lastName}` }
}

/* ─── Page ───────────────────────────────────────────────────────────────── */

export default async function ContactDetailPage({ params }: ContactPageProps) {
  const { id } = await params

  const contact = await prisma.contact.findUnique({
    where: { id },
    include: {
      company: true,
      owner: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          avatar: true,
          createdAt: true,
          updatedAt: true,
        },
      },
      deals: { orderBy: { createdAt: 'desc' } },
      tasks: { orderBy: { dueDate: 'asc' } },
      activities: { orderBy: { date: 'desc' }, take: 20 },
      notes: { orderBy: { createdAt: 'desc' } },
    },
  })

  if (!contact) notFound()

  const fullName = `${contact.firstName} ${contact.lastName}`
  const initials = getInitials(fullName)

  const openTasks = contact.tasks?.filter(
    (t) => t.status !== 'COMPLETED' && t.status !== 'CANCELLED'
  ) ?? []
  const activeDeals = contact.deals?.filter(
    (d) => d.stage !== 'WON' && d.stage !== 'LOST'
  ) ?? []

  return (
    <div className="space-y-6">
      {/* ── Breadcrumb ─────────────────────────────────────────────────────── */}
      <nav className="flex items-center gap-2 text-sm text-gray-500" aria-label="Breadcrumb">
        <Link href="/contacts" className="hover:text-gray-700 transition-colors">Contacts</Link>
        <ChevronRightIcon />
        <span className="text-gray-900 font-medium truncate max-w-xs">{fullName}</span>
      </nav>

      {/* ── Identity banner — aesthetic anchor of the detail view ────────── */}
      {/*   A quiet gradient drawn from the sidebar palette gives each         */}
      {/*   contact a sense of place without screaming for attention.          */}
      <div
        className="relative rounded-xl overflow-hidden border border-gray-100 shadow-sm"
        style={{
          background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 60%, #312e81 100%)',
        }}
      >
        {/* Subtle mesh texture via two overlaid radial gradients */}
        <span
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 60% 80% at 80% 50%, rgba(79,70,229,0.25) 0%, transparent 70%), radial-gradient(ellipse 40% 60% at 20% 80%, rgba(129,140,248,0.15) 0%, transparent 60%)',
          }}
        />

        <div className="relative flex flex-col sm:flex-row sm:items-center gap-5 px-6 py-6">
          {/* Avatar */}
          <div
            className="flex-shrink-0 flex items-center justify-center rounded-full text-indigo-100 font-bold select-none"
            style={{
              width: '64px',
              height: '64px',
              fontSize: '1.25rem',
              background: 'rgba(79,70,229,0.5)',
              border: '2px solid rgba(129,140,248,0.4)',
              letterSpacing: '0.04em',
            }}
            aria-hidden="true"
          >
            {initials}
          </div>

          {/* Identity */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-3 mb-1">
              <h1
                className="text-white font-semibold leading-tight"
                style={{ fontSize: '1.375rem', letterSpacing: '-0.02em' }}
              >
                {fullName}
              </h1>
              <StatusPill status={contact.status} />
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-indigo-200">
              {contact.position && (
                <span>{contact.position}</span>
              )}
              {contact.company && (
                <Link
                  href={`/companies/${contact.company.id}`}
                  className="flex items-center gap-1.5 hover:text-white transition-colors"
                >
                  <BuildingIcon />
                  {contact.company.name}
                </Link>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 mt-2 text-sm text-indigo-300">
              {contact.email && (
                <a
                  href={`mailto:${contact.email}`}
                  className="flex items-center gap-1.5 hover:text-white transition-colors"
                >
                  <MailIcon />
                  {contact.email}
                </a>
              )}
              {contact.phone && (
                <a
                  href={`tel:${contact.phone}`}
                  className="flex items-center gap-1.5 hover:text-white transition-colors"
                >
                  <PhoneIcon />
                  {contact.phone}
                </a>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
            <Link
              href={`/contacts/${contact.id}/edit`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium text-indigo-100 border border-indigo-400/30 hover:bg-indigo-600/40 hover:text-white transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            >
              <EditIcon />
              Edit
            </Link>
          </div>
        </div>

        {/* Stats row */}
        <div
          className="relative grid grid-cols-3 border-t"
          style={{ borderColor: 'rgba(129,140,248,0.2)' }}
        >
          {[
            { label: 'Deals', value: contact.deals?.length ?? 0 },
            { label: 'Tasks', value: contact.tasks?.length ?? 0 },
            { label: 'Activities', value: contact.activities?.length ?? 0 },
          ].map(({ label, value }, i, arr) => (
            <div
              key={label}
              className={[
                'flex flex-col items-center justify-center py-3.5 gap-0.5',
                i < arr.length - 1 ? 'border-r' : '',
              ].join(' ')}
              style={{ borderColor: 'rgba(129,140,248,0.2)' }}
            >
              <span
                className="text-white font-semibold tabular-nums"
                style={{ fontSize: '1.25rem', letterSpacing: '-0.02em' }}
              >
                {value}
              </span>
              <span className="text-xs text-indigo-300">{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Two-column body ─────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

        {/* ── Left column (2/3) ─────────────────────────────────────────────── */}
        <div className="lg:col-span-2 space-y-6">

          {/* Contact details card */}
          <Section title="Details">
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 text-sm">
              <DetailRow label="Full name" value={fullName} />
              <DetailRow label="Status">
                <StatusPill status={contact.status} />
              </DetailRow>
              {contact.email && (
                <DetailRow label="Email">
                  <a href={`mailto:${contact.email}`} className="text-indigo-600 hover:underline break-all">
                    {contact.email}
                  </a>
                </DetailRow>
              )}
              {contact.phone && (
                <DetailRow label="Phone">
                  <a href={`tel:${contact.phone}`} className="text-indigo-600 hover:underline">
                    {contact.phone}
                  </a>
                </DetailRow>
              )}
              {contact.position && <DetailRow label="Position" value={contact.position} />}
              {contact.company && (
                <DetailRow label="Company">
                  <Link href={`/companies/${contact.company.id}`} className="text-indigo-600 hover:underline">
                    {contact.company.name}
                  </Link>
                </DetailRow>
              )}
              <DetailRow label="Owner" value={contact.owner.name} />
              <DetailRow label="Added" value={formatDate(contact.createdAt, 'long')} />
            </dl>
          </Section>

          {/* Activity timeline — interactive, needs client boundary */}
          <Section title="Activity">
            <ActivityPanel
              activities={contact.activities ?? []}
              contactId={contact.id}
            />
          </Section>

          {/* Notes */}
          <Section title="Notes">
            <NotesPanel notes={contact.notes ?? []} contactId={contact.id} />
          </Section>
        </div>

        {/* ── Right column (1/3) ────────────────────────────────────────────── */}
        <div className="space-y-6">

          {/* Deals */}
          <Section
            title="Deals"
            count={contact.deals?.length}
            action={
              <Link
                href={`/deals?contactId=${contact.id}`}
                className="text-xs text-indigo-600 hover:underline font-medium"
              >
                View all
              </Link>
            }
          >
            {(contact.deals?.length ?? 0) === 0 ? (
              <SidebarEmpty
                icon={<TrendingUpIcon />}
                message="No deals linked yet."
              />
            ) : (
              <ul className="space-y-2">
                {contact.deals?.slice(0, 5).map((deal) => (
                  <li key={deal.id}>
                    <Link
                      href={`/deals/${deal.id}`}
                      className="flex items-start justify-between gap-3 p-3 rounded-lg border border-gray-100 bg-gray-50 hover:bg-gray-100 hover:border-gray-200 transition-colors"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-gray-900 truncate">{deal.title}</p>
                        <p className="text-xs text-gray-500 mt-0.5 tabular-nums">
                          {formatCurrency(deal.value)}
                          {deal.closeDate && (
                            <> · closes {formatDate(deal.closeDate, 'short')}</>
                          )}
                        </p>
                      </div>
                      <span
                        className={[
                          'shrink-0 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium mt-0.5',
                          getDealStageColor(deal.stage),
                        ].join(' ')}
                      >
                        {deal.stage.charAt(0) + deal.stage.slice(1).toLowerCase()}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Section>

          {/* Tasks */}
          <Section
            title="Tasks"
            count={openTasks.length}
            action={
              openTasks.length > 0 ? (
                <Link
                  href={`/tasks?contactId=${contact.id}`}
                  className="text-xs text-indigo-600 hover:underline font-medium"
                >
                  View all
                </Link>
              ) : undefined
            }
          >
            {(contact.tasks?.length ?? 0) === 0 ? (
              <SidebarEmpty
                icon={<CheckSquareIcon />}
                message="No tasks for this contact."
              />
            ) : (
              <ul className="space-y-2">
                {contact.tasks?.slice(0, 5).map((task) => {
                  const done = task.status === 'COMPLETED' || task.status === 'CANCELLED'
                  return (
                    <li
                      key={task.id}
                      className="flex items-start gap-3 p-3 rounded-lg border border-gray-100 bg-gray-50"
                    >
                      <span
                        className={[
                          'mt-0.5 w-4 h-4 shrink-0 flex items-center justify-center rounded',
                          done ? 'text-green-500' : 'text-gray-300',
                        ].join(' ')}
                        aria-hidden="true"
                      >
                        {done ? <CheckFilledIcon /> : <CheckOutlineIcon />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className={['text-sm font-medium truncate', done ? 'line-through text-gray-400' : 'text-gray-900'].join(' ')}>
                          {task.title}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5">
                          {task.dueDate && (
                            <span className="text-xs text-gray-500 tabular-nums">
                              {formatDate(task.dueDate, 'short')}
                            </span>
                          )}
                          <span
                            className={[
                              'inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium',
                              getPriorityColor(task.priority),
                            ].join(' ')}
                          >
                            {task.priority.charAt(0) + task.priority.slice(1).toLowerCase()}
                          </span>
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </Section>

          {/* Metadata */}
          <Section title="Metadata">
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-xs font-medium text-gray-500 mb-0.5">Contact ID</dt>
                <dd className="text-gray-700 font-mono text-xs break-all">{contact.id}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-gray-500 mb-0.5">Created</dt>
                <dd className="text-gray-700">{formatDate(contact.createdAt, 'long')}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-gray-500 mb-0.5">Last updated</dt>
                <dd className="text-gray-700">{formatDate(contact.updatedAt, 'long')}</dd>
              </div>
            </dl>
          </Section>
        </div>
      </div>
    </div>
  )
}

/* ─── Sub-components ─────────────────────────────────────────────────────── */

/**
 * Section wrapper — white card with consistent padding & optional header action.
 */
function Section({
  title,
  count,
  action,
  children,
}: {
  title: string
  count?: number
  action?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
          {count !== undefined && (
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gray-100 text-gray-600 text-xs font-medium tabular-nums">
              {count}
            </span>
          )}
        </div>
        {action && <div>{action}</div>}
      </div>
      <div className="px-5 py-4">{children}</div>
    </div>
  )
}

function DetailRow({
  label,
  value,
  children,
}: {
  label: string
  value?: string
  children?: React.ReactNode
}) {
  return (
    <div>
      <dt className="text-xs font-medium text-gray-500 mb-0.5">{label}</dt>
      <dd className="text-sm text-gray-900">
        {children ?? value ?? <span className="text-gray-400">—</span>}
      </dd>
    </div>
  )
}

function StatusPill({ status }: { status: string }) {
  return (
    <span
      className={[
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        getStatusColor(status),
      ].join(' ')}
    >
      {status.charAt(0) + status.slice(1).toLowerCase()}
    </span>
  )
}

function SidebarEmpty({ icon, message }: { icon: React.ReactNode; message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-6 gap-2 text-center">
      <span className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center text-gray-400">
        {icon}
      </span>
      <p className="text-xs text-gray-500">{message}</p>
    </div>
  )
}

/* ─── Icons ──────────────────────────────────────────────────────────────── */

function ChevronRightIcon() {
  return (
    <svg className="w-3.5 h-3.5 text-gray-400" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 4l4 4-4 4" />
    </svg>
  )
}

function BuildingIcon() {
  return (
    <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="3" width="12" height="11" rx="1" />
      <path d="M5 14V9h2v5M9 14V9h2v5M2 6h12" />
    </svg>
  )
}

function MailIcon() {
  return (
    <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <rect x="1.5" y="3.5" width="13" height="9" rx="1.5" />
      <path d="M1.5 5.5 8 9.5l6.5-4" />
    </svg>
  )
}

function PhoneIcon() {
  return (
    <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 2.5a1 1 0 0 1 1-.5h1.5l1 2.5-1.5 1a7 7 0 0 0 3 3l1-1.5 2.5 1V10a1 1 0 0 1-.5 1C5.5 11 3 7 3 3.5v-1Z" />
    </svg>
  )
}

function EditIcon() {
  return (
    <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 2.5a1.5 1.5 0 0 1 2.5 1.5L5 12.5l-3 .5.5-3L11 2.5Z" />
    </svg>
  )
}

function SmallPlusIcon() {
  return (
    <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M8 3v10M3 8h10" />
    </svg>
  )
}

function TrendingUpIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  )
}

function CheckSquareIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="2" width="12" height="12" rx="2" />
      <path d="m5 8 2 2 4-4" />
    </svg>
  )
}

function CheckFilledIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path fillRule="evenodd" d="M12.207 4.793a1 1 0 0 1 0 1.414l-5 5a1 1 0 0 1-1.414 0l-2.5-2.5a1 1 0 1 1 1.414-1.414L6.5 9.086l4.293-4.293a1 1 0 0 1 1.414 0Z" clipRule="evenodd" />
    </svg>
  )
}

function CheckOutlineIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="2" width="12" height="12" rx="2" />
    </svg>
  )
}
