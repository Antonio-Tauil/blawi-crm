'use client'

import { useState, useRef, DragEvent, ChangeEvent } from 'react'
import { UploadCloud, FileText, FileImage, File, X, CheckCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { DocumentCategory } from '@/types'

interface DocumentUploadProps {
  onUpload: (file: File, category: string) => Promise<void>
  contactId?: string
  companyId?: string
  dealId?: string
}

const CATEGORIES: { value: DocumentCategory; label: string }[] = [
  { value: 'CONTRACT',     label: 'Contract'     },
  { value: 'PROPOSAL',     label: 'Proposal'     },
  { value: 'INVOICE',      label: 'Invoice'      },
  { value: 'PRESENTATION', label: 'Presentation' },
  { value: 'REPORT',       label: 'Report'       },
  { value: 'OTHER',        label: 'Other'        },
]

function formatFileSize(bytes: number): string {
  if (bytes < 1024)         return `${bytes} B`
  if (bytes < 1024 * 1024)  return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function FilePreviewIcon({ type, className }: { type: string; className?: string }) {
  if (type === 'application/pdf' || type.includes('word') || type.startsWith('text/')) {
    return <FileText className={className} />
  }
  if (type.startsWith('image/')) return <FileImage className={className} />
  return <File className={className} />
}

type UploadState = 'idle' | 'uploading' | 'done' | 'error'

export function DocumentUpload({ onUpload }: DocumentUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [file, setFile]         = useState<File | null>(null)
  const [category, setCategory] = useState<DocumentCategory>('OTHER')
  const [uploadState, setUploadState] = useState<UploadState>('idle')
  const [errorMsg, setErrorMsg]       = useState<string | null>(null)
  const [progress, setProgress]       = useState(0)

  function pickFile(f: File) {
    setFile(f)
    setUploadState('idle')
    setErrorMsg(null)
    setProgress(0)
  }

  function handleDragOver(e: DragEvent<HTMLDivElement>) {
    e.preventDefault()
    setDragging(true)
  }

  function handleDragLeave(e: DragEvent<HTMLDivElement>) {
    e.preventDefault()
    setDragging(false)
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault()
    setDragging(false)
    const dropped = e.dataTransfer.files[0]
    if (dropped) pickFile(dropped)
  }

  function handleInputChange(e: ChangeEvent<HTMLInputElement>) {
    const chosen = e.target.files?.[0]
    if (chosen) pickFile(chosen)
    // reset value so the same file can be re-selected
    e.target.value = ''
  }

  function clearFile() {
    setFile(null)
    setUploadState('idle')
    setErrorMsg(null)
    setProgress(0)
  }

  async function handleUpload() {
    if (!file || uploadState === 'uploading') return
    setUploadState('uploading')
    setErrorMsg(null)

    // Fake progress ticks so the bar moves visually while the actual upload runs
    let tick = 0
    const interval = setInterval(() => {
      tick += Math.random() * 18 + 4
      setProgress(Math.min(tick, 90))
    }, 120)

    try {
      await onUpload(file, category)
      clearInterval(interval)
      setProgress(100)
      setUploadState('done')
      // Reset after a short success display
      setTimeout(() => {
        clearFile()
      }, 1800)
    } catch (err) {
      clearInterval(interval)
      setProgress(0)
      setUploadState('error')
      setErrorMsg(err instanceof Error ? err.message : 'Upload failed. Please try again.')
    }
  }

  const isUploading = uploadState === 'uploading'
  const isDone      = uploadState === 'done'

  return (
    <div className="space-y-4">
      {/* Drop zone */}
      {!file ? (
        <div
          role="button"
          tabIndex={0}
          aria-label="Drop a file here or click to browse"
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click() }}
          className={cn(
            'relative flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 py-10 cursor-pointer',
            'transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500',
            dragging
              ? 'border-indigo-400 bg-indigo-50'
              : 'border-gray-200 bg-gray-50 hover:border-indigo-300 hover:bg-indigo-50/30'
          )}
        >
          <div className={cn(
            'w-12 h-12 rounded-full flex items-center justify-center transition-colors',
            dragging ? 'bg-indigo-100' : 'bg-white border border-gray-200'
          )}>
            <UploadCloud className={cn('w-6 h-6 transition-colors', dragging ? 'text-indigo-600' : 'text-gray-400')} />
          </div>
          <div className="text-center">
            <p className="text-sm font-medium text-gray-700">
              {dragging ? 'Drop to upload' : 'Drop a file here'}
            </p>
            <p className="text-xs text-gray-400 mt-0.5">
              or{' '}
              <span className="text-indigo-600 font-medium underline underline-offset-2">browse your computer</span>
            </p>
          </div>
          <p className="text-xs text-gray-400">PDF, Word, Excel, images, and more</p>
        </div>
      ) : (
        /* File preview card */
        <div className="flex items-start gap-3 bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
          <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center flex-shrink-0">
            <FilePreviewIcon type={file.type} className="w-5 h-5 text-indigo-600" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">{file.name}</p>
            <p className="text-xs text-gray-400 mt-0.5">{formatFileSize(file.size)}</p>

            {/* Progress bar */}
            {isUploading && (
              <div className="mt-2">
                <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 rounded-full transition-all duration-150"
                    style={{ width: `${progress}%` }}
                    role="progressbar"
                    aria-valuenow={progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  />
                </div>
                <p className="text-xs text-gray-400 mt-1">Uploading… {Math.round(progress)}%</p>
              </div>
            )}

            {isDone && (
              <div className="flex items-center gap-1 mt-1.5">
                <CheckCircle className="w-3.5 h-3.5 text-green-500" />
                <span className="text-xs text-green-600 font-medium">Uploaded</span>
              </div>
            )}
          </div>

          {!isUploading && !isDone && (
            <button
              onClick={clearFile}
              aria-label="Remove file"
              className="flex-shrink-0 text-gray-400 hover:text-gray-600 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500 rounded"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {/* Hidden real input */}
      <input
        ref={inputRef}
        type="file"
        accept="*/*"
        onChange={handleInputChange}
        className="sr-only"
        aria-hidden="true"
        tabIndex={-1}
      />

      {/* Category + upload controls */}
      {file && !isDone && (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
          <div className="flex-1">
            <label htmlFor="doc-category" className="block text-xs font-medium text-gray-600 mb-1.5">
              Category
            </label>
            <select
              id="doc-category"
              value={category}
              onChange={e => setCategory(e.target.value as DocumentCategory)}
              disabled={isUploading}
              className="block w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 shadow-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-50"
            >
              {CATEGORIES.map(c => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>

          <button
            onClick={handleUpload}
            disabled={isUploading}
            className="sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-sm font-medium rounded-lg shadow-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <UploadCloud className="w-4 h-4" />
            {isUploading ? 'Uploading…' : 'Upload'}
          </button>
        </div>
      )}

      {/* Error message */}
      {errorMsg && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2" role="alert">
          {errorMsg}
        </p>
      )}
    </div>
  )
}
