import { notFound } from 'next/navigation'
import Link from 'next/link'
import { cookies } from 'next/headers'
import {
  ArrowLeft,
  Download,
  FileText,
  FileImage,
  File,
  Calendar,
  User,
  Tag,
  HardDrive,
  ExternalLink,
} from 'lucide-react'
import { formatDate } from '@/lib/utils'
import type { DocumentWithRelations, DocumentCategory } from '@/types'

// ─── helpers ──────────────────────────────────────────────────────────────────

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

const CATEGORY_LABEL: Record<DocumentCategory, string> = {
  CONTRACT:     'Contract',
  PROPOSAL:     'Proposal',
  INVOICE:      'Invoice',
  PRESENTATION: 'Presentation',
  REPORT:       'Report',
  OTHER:        'Other',
}

const CATEGORY_COLORS: Record<DocumentCategory, string> = {
  CONTRACT:     'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/60',
  PROPOSAL:     'bg-purple-50 text-purple-700 ring-1 ring-purple-200/60',
  INVOICE:      'bg-green-50 text-green-700 ring-1 ring-green-200/60',
  PRESENTATION: 'bg-orange-50 text-orange-700 ring-1 ring-orange-200/60',
  REPORT:       'bg-blue-50 text-blue-700 ring-1 ring-blue-200/60',
  OTHER:        'bg-gray-100 text-gray-600 ring-1 ring-gray-200/60',
}

function mimeIconBg(mimeType: string): string {
  if (mimeType === 'application/pdf')   return 'text-red-500 bg-red-50'
  if (mimeType.startsWith('image/'))    return 'text-emerald-500 bg-emerald-50'
  if (mimeType.includes('word') || mimeType.includes('document')) return 'text-blue-500 bg-blue-50'
  if (mimeType.includes('sheet') || mimeType.includes('excel'))   return 'text-green-600 bg-green-50'
  if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) return 'text-orange-500 bg-orange-50'
  if (mimeType.startsWith('text/'))     return 'text-gray-600 bg-gray-100'
  return 'text-gray-500 bg-gray-100'
}

function FileIcon({ mimeType, className }: { mimeType: string; className?: string }) {
  if (
    mimeType === 'application/pdf' ||
    mimeType.includes('word') ||
    mimeType.startsWith('text/')
  ) {
    return <FileText className={className} />
  }
  if (mimeType.startsWith('image/')) {
    return <FileImage className={className} />
  }
  return <File className={className} />
}

function isPdf(mimeType: string): boolean {
  return mimeType === 'application/pdf'
}

function isText(mimeType: string): boolean {
  return mimeType.startsWith('text/')
}

// ─── data fetch ───────────────────────────────────────────────────────────────

async function fetchDocument(id: string): Promise<DocumentWithRelations | null> {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get('auth-token')?.value

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'

    const res = await fetch(`${baseUrl}/api/documents/${id}`, {
      headers: token ? { Cookie: `auth-token=${token}` } : {},
      cache: 'no-store',
    })

    if (!res.ok) return null

    const json = await res.json()
    return json.document ?? null
  } catch {
    return null
  }
}

// ─── page ──────────────────────────────────────────────────────────────────────

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function DocumentDetailPage({ params }: PageProps) {
  const { id } = await params
  const doc = await fetchDocument(id)

  if (!doc) {
    notFound()
  }

  const iconColorClass = mimeIconBg(doc.mimeType)
  const categoryLabel  = CATEGORY_LABEL[doc.category]
  const categoryColor  = CATEGORY_COLORS[doc.category]
  const showContent    = isText(doc.mimeType) && doc.content
  const showPdfPreview = isPdf(doc.mimeType)
  const downloadHref   = `/uploads/${doc.path}`
  const isImage        = doc.mimeType.startsWith('image/')

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-screen-lg mx-auto px-6 py-8">

        {/* Back link */}
        <Link
          href="/documents"
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 mb-6 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500 rounded group"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
          Back to documents
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* ── left: metadata card ───────────────────────────────────────── */}
          <aside className="lg:col-span-1 space-y-4">
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">

              {/* Icon + name */}
              <div className="flex items-start gap-3 mb-4">
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${iconColorClass}`}>
                  <FileIcon mimeType={doc.mimeType} className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h1
                    className="font-semibold text-gray-900 leading-snug break-words"
                    style={{ fontSize: '1.0625rem', letterSpacing: '-0.01em' }}
                  >
                    {doc.name}
                  </h1>
                  {doc.originalName !== doc.name && (
                    <p className="text-xs text-gray-400 mt-0.5 break-all">{doc.originalName}</p>
                  )}
                </div>
              </div>

              {/* Category badge */}
              <div className="mb-4">
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${categoryColor}`}>
                  <Tag className="w-3 h-3" />
                  {categoryLabel}
                </span>
              </div>

              {/* Metadata list */}
              <dl className="space-y-3">
                <MetaRow
                  icon={<HardDrive className="w-3.5 h-3.5" />}
                  label="File size"
                  value={formatFileSize(doc.size)}
                />
                <MetaRow
                  icon={<File className="w-3.5 h-3.5" />}
                  label="Type"
                  value={doc.mimeType}
                />
                <MetaRow
                  icon={<User className="w-3.5 h-3.5" />}
                  label="Uploaded by"
                  value={doc.uploadedBy.name}
                />
                <MetaRow
                  icon={<Calendar className="w-3.5 h-3.5" />}
                  label="Uploaded"
                  value={formatDate(doc.createdAt, 'long')}
                />
                {doc.updatedAt && doc.updatedAt !== doc.createdAt && (
                  <MetaRow
                    icon={<Calendar className="w-3.5 h-3.5" />}
                    label="Last updated"
                    value={formatDate(doc.updatedAt, 'long')}
                  />
                )}
              </dl>

              {/* Download button */}
              <div className="mt-5 pt-4 border-t border-gray-100">
                <a
                  href={downloadHref}
                  download={doc.originalName}
                  className="flex items-center justify-center gap-2 w-full px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-sm font-medium rounded-lg shadow-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                >
                  <Download className="w-4 h-4" />
                  Download
                </a>
                <a
                  href={downloadHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 w-full mt-2 px-4 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Open in new tab
                </a>
              </div>
            </div>
          </aside>

          {/* ── right: preview ────────────────────────────────────────────── */}
          <main className="lg:col-span-2">
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">

              <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-gray-900">Preview</h2>
                {doc.mimeType && (
                  <span className="text-xs text-gray-400 font-mono">{doc.mimeType}</span>
                )}
              </div>

              <div className="p-5">
                {/* Text content */}
                {showContent && (
                  <pre
                    className="text-xs text-gray-700 leading-relaxed font-mono whitespace-pre-wrap break-words bg-gray-50 rounded-lg border border-gray-100 p-4 max-h-[600px] overflow-y-auto"
                    tabIndex={0}
                    aria-label="Document text content"
                  >
                    {doc.content}
                  </pre>
                )}

                {/* PDF preview */}
                {showPdfPreview && (
                  <div className="space-y-3">
                    <iframe
                      src={downloadHref}
                      title={`PDF preview: ${doc.name}`}
                      className="w-full rounded-lg border border-gray-200 bg-gray-50"
                      style={{ height: '620px' }}
                      aria-label={`Embedded preview of ${doc.name}`}
                    />
                    <p className="text-xs text-gray-400 text-center">
                      PDF preview may not be available in all browsers.{' '}
                      <a
                        href={downloadHref}
                        download={doc.originalName}
                        className="text-indigo-600 hover:text-indigo-800 underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500 rounded"
                      >
                        Download instead
                      </a>
                    </p>
                  </div>
                )}

                {/* Image preview */}
                {isImage && (
                  <div className="flex items-center justify-center bg-gray-50 rounded-lg border border-gray-100 p-4 min-h-[300px]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={downloadHref}
                      alt={doc.name}
                      className="max-w-full max-h-[600px] object-contain rounded"
                    />
                  </div>
                )}

                {/* Fallback — unsupported preview */}
                {!showContent && !showPdfPreview && !isImage && (
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <div className={`w-14 h-14 rounded-xl flex items-center justify-center mb-4 ${iconColorClass}`}>
                      <FileIcon mimeType={doc.mimeType} className="w-6 h-6" />
                    </div>
                    <p className="text-sm font-medium text-gray-900 mb-1">No preview available</p>
                    <p className="text-xs text-gray-500 mb-5 max-w-xs">
                      This file type can&apos;t be displayed in the browser. Download it to open it in the right app.
                    </p>
                    <a
                      href={downloadHref}
                      download={doc.originalName}
                      className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg shadow-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                    >
                      <Download className="w-4 h-4" />
                      Download {doc.originalName}
                    </a>
                  </div>
                )}
              </div>
            </div>
          </main>

        </div>
      </div>
    </div>
  )
}

// ─── metadata row ──────────────────────────────────────────────────────────────

function MetaRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="flex items-start gap-2.5">
      <div className="text-gray-400 mt-0.5 flex-shrink-0">{icon}</div>
      <div className="min-w-0">
        <dt className="text-xs text-gray-400 leading-none mb-0.5">{label}</dt>
        <dd className="text-xs font-medium text-gray-700 break-all leading-snug">{value}</dd>
      </div>
    </div>
  )
}
