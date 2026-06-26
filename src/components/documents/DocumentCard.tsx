'use client'

import { useState } from 'react'
import { FileText, FileImage, File, Download, Trash2, Calendar, User, Tag } from 'lucide-react'
import { cn, formatDate } from '@/lib/utils'
import type { DocumentWithRelations, DocumentCategory } from '@/types'

interface DocumentCardProps {
  document: DocumentWithRelations
  onDelete?: (id: string) => Promise<void>
}

const CATEGORY_COLORS: Record<DocumentCategory, string> = {
  CONTRACT:     'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/60',
  PROPOSAL:     'bg-purple-50 text-purple-700 ring-1 ring-purple-200/60',
  INVOICE:      'bg-green-50 text-green-700 ring-1 ring-green-200/60',
  PRESENTATION: 'bg-orange-50 text-orange-700 ring-1 ring-orange-200/60',
  REPORT:       'bg-blue-50 text-blue-700 ring-1 ring-blue-200/60',
  OTHER:        'bg-gray-100 text-gray-600 ring-1 ring-gray-200/60',
}

const CATEGORY_LABEL: Record<DocumentCategory, string> = {
  CONTRACT:     'Contract',
  PROPOSAL:     'Proposal',
  INVOICE:      'Invoice',
  PRESENTATION: 'Deck',
  REPORT:       'Report',
  OTHER:        'Other',
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024)          return `${bytes} B`
  if (bytes < 1024 * 1024)   return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function FileIcon({ mimeType, className }: { mimeType: string; className?: string }) {
  if (mimeType === 'application/pdf' || mimeType.includes('word') || mimeType.includes('text')) {
    return <FileText className={className} />
  }
  if (mimeType.startsWith('image/')) {
    return <FileImage className={className} />
  }
  return <File className={className} />
}

function mimeColor(mimeType: string): string {
  if (mimeType === 'application/pdf')  return 'text-red-500 bg-red-50'
  if (mimeType.startsWith('image/'))   return 'text-emerald-500 bg-emerald-50'
  if (mimeType.includes('word') || mimeType.includes('document')) return 'text-blue-500 bg-blue-50'
  if (mimeType.includes('sheet') || mimeType.includes('excel'))   return 'text-green-600 bg-green-50'
  if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) return 'text-orange-500 bg-orange-50'
  return 'text-gray-500 bg-gray-100'
}

export function DocumentCard({ document: doc, onDelete }: DocumentCardProps) {
  const [deleting, setDeleting] = useState(false)

  async function handleDelete() {
    if (!onDelete || deleting) return
    setDeleting(true)
    try {
      await onDelete(doc.id)
    } finally {
      setDeleting(false)
    }
  }

  const iconColor = mimeColor(doc.mimeType)

  return (
    <article className={cn(
      'group relative bg-white rounded-xl border border-gray-100 shadow-sm',
      'transition-shadow duration-200 hover:shadow-md hover:border-gray-200',
      deleting && 'opacity-50 pointer-events-none'
    )}>
      <div className="p-4">
        {/* Header: icon + category badge */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0', iconColor)}>
            <FileIcon mimeType={doc.mimeType} className="w-5 h-5" />
          </div>
          <span className={cn(
            'inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium mt-0.5',
            CATEGORY_COLORS[doc.category]
          )}>
            <Tag className="w-2.5 h-2.5" />
            {CATEGORY_LABEL[doc.category]}
          </span>
        </div>

        {/* File name */}
        <h3 className="text-sm font-semibold text-gray-900 leading-snug truncate mb-0.5" title={doc.name}>
          {doc.name}
        </h3>
        {doc.originalName !== doc.name && (
          <p className="text-xs text-gray-400 truncate mb-3" title={doc.originalName}>
            {doc.originalName}
          </p>
        )}

        {/* Meta row */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-3">
          <span className="text-xs text-gray-500 font-medium tabular-nums">
            {formatFileSize(doc.size)}
          </span>
          <span className="text-gray-200 text-xs select-none">·</span>
          <span className="inline-flex items-center gap-1 text-xs text-gray-400">
            <Calendar className="w-3 h-3" />
            {formatDate(doc.createdAt)}
          </span>
          <span className="text-gray-200 text-xs select-none">·</span>
          <span className="inline-flex items-center gap-1 text-xs text-gray-400">
            <User className="w-3 h-3" />
            {doc.uploadedBy.name}
          </span>
        </div>
      </div>

      {/* Actions footer */}
      <div className="px-4 pb-4 flex items-center gap-2">
        <a
          href={`/uploads/${doc.path}`}
          download={doc.originalName}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500"
        >
          <Download className="w-3.5 h-3.5" />
          Download
        </a>

        {onDelete && (
          <button
            onClick={handleDelete}
            disabled={deleting}
            aria-label="Delete document"
            className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-500 disabled:opacity-50"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
    </article>
  )
}
