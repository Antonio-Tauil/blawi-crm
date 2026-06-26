import type { Metadata } from 'next'
import Sidebar from '@/components/layout/Sidebar'
import Header from '@/components/layout/Header'

export const metadata: Metadata = {
  title: {
    template: '%s — Quoota CRM',
    default: 'Quoota CRM',
  },
}

export default function CrmLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen" style={{ background: '#f8fafc' }}>
      {/* Fixed sidebar */}
      <Sidebar />

      {/* Main content area — offset by sidebar width */}
      <div
        className="flex flex-col flex-1 min-h-screen"
        style={{ marginLeft: '240px' }}
      >
        <Header />
        <main className="flex-1 p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
