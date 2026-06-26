'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { Plus, Search, X, Loader2, AlertCircle, FileText, FolderOpen } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { DocumentCard } from '@/components/documents/DocumentCard'
import { DocumentUpload } from '@/components/documents/DocumentUpload'
import PageHeader from '@/components/layout/PageHeader'
import { cn } from '@/lib/utils'
import type { DocumentWithRelations, DocumentCategory } from '@/types'

// ─── category filter config ────────────────────────────────────────────────

type CategoryFilter = 'ALL' | DocumentCategory

interface CategoryTab {
  key: CategoryFilter
  label: string
}

const CATEGORY_TABS: CategoryTab[] = [
  { key: 'ALL',          label: 'All'          },
  { key: 'CONTRACT',     label: 'Contracts'    },
  { key: 'PROPOSAL',     label: 'Proposals'    },
  { key: 'INVOICE',      label: 'Invoices'     },
  { key: 'PRESENTATION', label: 'Decks'        },
  { key: 'REPORT',       label: 'Reports'      },
  { key: 'OTHER',        label: 'Other'        },
]

// ─── page ──────────────────────────────────────────────────────────────────

export default function DocumentsPage() {
  const [documents, setDocuments]   = useState<DocumentWithRelations[]>([])
  const [loading, setLoading]       = useState(true)
  const [fetchError, setFetchError] = useState<string | null>(null)
  const [category, setCategory]     = useState<CategoryFilter>('ALL')
  const [search, setSearch]         = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [modalOpen, setModalOpen]   = useState(false)
  const searchRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // ── debounce search input ─────────────────────────────────────────────────

  function handleSearchChange(value: string) {
    setSearch(value)
    if (searchRef.current) clearTimeout(searchRef.current)
    searchRef.current = setTimeout(() => setDebouncedSearch(value), 300)
  }

  function clearSearch() {
    setSearch('')
    setDebouncedSearch('')
    if (searchRef.current) clearTimeout(searchRef.current)
  }

  // ── fetch ─────────────────────────────────────────────────────────────────

  const fetchDocuments = useCallback(async () => {
    setLoading(true)
    setFetchError(null)
    try {
      const params = new URLSearchParams({ limit: '200' })
      if (debouncedSearch) params.set('search', debouncedSearch)
      if (category !== 'ALL') params.set('category', category)

      const res = await fetch(`/api/documents?${params}`)
      if (!res.ok) throw new Error(`Server error ${res.status}`)
      const json = await res.json()
      setDocuments(json.documents ?? [])
    } catch (err) {
      setFetchError(err instanceof Error ? err.message : 'Could not load documents.')
    } finally {
      setLoading(false)
    }
  }, [debouncedSearch, category])

  useEffect(() => {
    fetchDocuments()
  }, [fetchDocuments])

  // ── upload ────────────────────────────────────────────────────────────────

  async function handleUpload(file: File, cat: string) {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('category', cat)

    const res = await fetch('/api/documents/upload', {
      method: 'POST',
      body: formData,
    })
    if (!res.ok) {
      const json = await res.json().catch(() => ({}))
      throw new Error(json.error ?? `Upload failed (${res.status})`)
    }
    setModalOpen(false)
    await fetchDocuments()
  }

  // ── delete ────────────────────────────────────────────────────────────────

  async function handleDelete(id: string) {
    setDocuments(prev => prev.filter(d => d.id !== id))
    try {
      const res = await fetch(`/api/documents/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Delete failed')
    } catch {
      await fetchDocuments()
    }
  }

  // ── derived ───────────────────────────────────────────────────────────────

  function countFor(key: CategoryFilter): number {
    // We only have the current filtered set — show total when API-filtered
    if (key === 'ALL') return documents.length
    return documents.filter(d => d.category === key).length
  }

  const hasActiveSearch = debouncedSearch.length > 0

  // ─── render ──────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-screen-xl mx-auto px-6 py-8">

        {/* Page header */}
        <PageHeader
          title="Documents"
          description="Contracts, proposals, invoices, and other files"
          action={
            <button
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-sm font-medium rounded-lg shadow-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              <Plus className="w-4 h-4" />
              Upload document
            </button>
          }
        />

        {/* Filter + search bar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          {/* Category tabs */}
          <div
            className="flex items-center gap-1 bg-white rounded-xl border border-gray-100 shadow-sm p-1.5 overflow-x-auto flex-1"
            role="tablist"
            aria-label="Filter by category"
          >
            {CATEGORY_TABS.map(tab => {
              const active = category === tab.key
              const count  = countFor(tab.key)
              return (
                <button
                  key={tab.key}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(tab.key)}
                  className={cn(
                    'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500',
                    active
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  )}
                >
                  {tab.label}
                  {tab.key !== 'ALL' && (
                    <span className={cn(
                      'inline-flex items-center justify-center text-xs tabular-nums rounded px-1 min-w-[1.125rem] h-4 font-semibold',
                      active ? 'bg-indigo-500 text-indigo-100' : 'bg-gray-100 text-gray-500'
                    )}>
                      {count}
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          {/* Search */}
          <div className="relative shrink-0 sm:w-56">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={e => handleSearchChange(e.target.value)}
              placeholder="Search documents…"
              aria-label="Search documents by name"
              className="w-full h-full min-h-[2.625rem] pl-9 pr-8 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 placeholder:text-gray-400 shadow-sm transition-colors focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            />
            {search && (
              <button
                onClick={clearSearch}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500 rounded"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3">
            <Loader2 className="w-6 h-6 text-indigo-400 animate-spin" />
            <p className="text-sm text-gray-500">Loading documents…</p>
          </div>
        ) : fetchError ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3 bg-white rounded-xl border border-gray-100 shadow-sm">
            <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center">
              <AlertCircle className="w-5 h-5 text-red-500" />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-gray-900 mb-1">Could not load documents</p>
              <p className="text-xs text-gray-500">{fetchError}</p>
            </div>
            <button
              onClick={fetchDocuments}
              className="mt-1 text-xs text-indigo-600 hover:text-indigo-800 font-medium underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500 rounded"
            >
              Try again
            </button>
          </div>
        ) : documents.length === 0 ? (
          <EmptyDocuments
            searched={hasActiveSearch}
            category={category}
            onUpload={() => setModalOpen(true)}
          />
        ) : (
          <>
            <p className="text-xs text-gray-400 mb-4 tabular-nums">
              {documents.length} {documents.length === 1 ? 'document' : 'documents'}
              {hasActiveSearch && ` matching "${debouncedSearch}"`}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {documents.map(doc => (
                <DocumentCard
                  key={doc.id}
                  document={doc}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Upload modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Upload document"
        size="md"
      >
        <DocumentUpload onUpload={handleUpload} />
      </Modal>
    </div>
  )
}

// ─── empty state ──────────────────────────────────────────────────────────────

function EmptyDocuments({
  searched,
  category,
  onUpload,
}: {
  searched: boolean
  category: CategoryFilter
  onUpload: () => void
}) {
  if (searched) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center bg-white rounded-xl border border-gray-100 shadow-sm">
        <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-4">
          <Search className="w-5 h-5 text-gray-400" />
        </div>
        <p className="text-sm font-medium text-gray-900 mb-1">No results</p>
        <p className="text-xs text-gray-500">Try a different search term or clear the filter.</p>
      </div>
    )
  }

  if (category !== 'ALL') {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center bg-white rounded-xl border border-gray-100 shadow-sm">
        <div className="w-12 h-12 rounded-full bg-indigo-50 flex items-center justify-center mb-4">
          <FolderOpen className="w-5 h-5 text-indigo-400" />
        </div>
        <p className="text-sm font-medium text-gray-900 mb-1">No documents in this category</p>
        <p className="text-xs text-gray-500 mb-4">Upload one to get started.</p>
        <button
          onClick={onUpload}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500"
        >
          <Plus className="w-3.5 h-3.5" />
          Upload document
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center justify-center py-20 text-center bg-white rounded-xl border border-gray-100 shadow-sm">
      <div className="w-14 h-14 rounded-full bg-indigo-50 flex items-center justify-center mb-4">
        <FileText className="w-7 h-7 text-indigo-400" />
      </div>
      <p className="text-gray-900 font-medium text-base mb-1">No documents yet</p>
      <p className="text-gray-500 text-sm max-w-xs mb-5">
        Upload contracts, proposals, invoices, and more to keep everything in one place.
      </p>
      <button
        onClick={onUpload}
        className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg shadow-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
      >
        <Plus className="w-4 h-4" />
        Upload your first document
      </button>
    </div>
  )
}
