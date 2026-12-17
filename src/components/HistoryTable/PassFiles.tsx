import React, { useMemo, useState, useEffect } from 'react'
import * as VIAM from '@viamrobotics/sdk'
import { useViamClients } from '../../lib/contexts/ViamClientContext'
import { useSinglePass } from '../../lib/contexts/SinglePassContext.tsx'
import Spinner from '../Spinner.tsx'
import RenderIf from '../RenderIf.tsx'
import { formatBytes } from '../../lib/uiUtils'
import type { BinaryDataFile } from '../../lib/BinaryDataFile'
import { categorizeFile, type FileCategory } from '../../lib/fileCategories'

type SortKey = 'name' | 'size'
type Sort = { key: SortKey; descending: boolean }

const baseName = (file: BinaryDataFile) => file.fileName.split('/').pop() || ''

const compareBy: Record<
  SortKey,
  (a: BinaryDataFile, b: BinaryDataFile) => number
> = {
  name: (a, b) =>
    baseName(a).localeCompare(baseName(b), undefined, { numeric: true }),
  size: (a, b) => a.sizeBytes - b.sizeBytes,
}

const defaultDescending: Record<SortKey, boolean> = { name: false, size: true }

export const PassFiles: React.FC = () => {
  const { isFetchingPassFiles, arePassFilesLoaded, passFiles } = useSinglePass()
  const { viamClient } = useViamClients()

  const [isExpanded, setIsExpanded] = useState<boolean>(false)
  const [fileSearchInput, setFileSearchInput] = useState<string>('')
  const [debouncedFileSearchInput, setDebouncedFileSearchInput] =
    useState<string>('')
  const [sort, setSort] = useState<Sort | null>(null)
  const [category, setCategory] = useState<FileCategory | null>(null)

  const toggleSort = (key: SortKey) =>
    setSort((current) =>
      current?.key === key
        ? { key, descending: !current.descending }
        : { key, descending: defaultDescending[key] }
    )

  const sortArrow = (key: SortKey) =>
    sort?.key === key ? (sort.descending ? ' ▼' : ' ▲') : ''

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedFileSearchInput(fileSearchInput)
    }, 300)

    return () => {
      clearTimeout(handler)
    }
  }, [fileSearchInput])

  const handleDownload = async (file: VIAM.dataApi.BinaryData) => {
    try {
      if (file.metadata?.binaryDataId) {
        const signedUrl = await viamClient.dataClient.createBinaryDataSignedURL(
          file.metadata.binaryDataId,
          1
        )
        const a = document.createElement('a')
        a.href = signedUrl
        a.download = file.metadata?.fileName?.split('/').pop() || 'download'
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
      }
    } catch (error) {
      console.error('Error downloading file:', error)
      alert('Failed to download file')
    }
  }

  const categorizedFiles = useMemo(
    () =>
      passFiles.map((file) => ({
        file,
        category: categorizeFile(file.fileName),
      })),
    [passFiles]
  )

  const categoryCounts = useMemo(() => {
    const counts = new Map<FileCategory, number>()
    for (const { category } of categorizedFiles) {
      counts.set(category, (counts.get(category) ?? 0) + 1)
    }
    return [...counts].sort(([, a], [, b]) => b - a)
  }, [categorizedFiles])

  const filteredPassFiles = useMemo(() => {
    const searchTerm = debouncedFileSearchInput.toLowerCase()
    const matching = categorizedFiles
      .filter(
        (entry) =>
          (!category || entry.category === category) &&
          entry.file.fileName.toLowerCase().includes(searchTerm)
      )
      .map(({ file }) => file)
    if (!sort) return matching

    const sign = sort.descending ? -1 : 1
    return matching.sort((a, b) => sign * compareBy[sort.key](a, b))
  }, [categorizedFiles, category, debouncedFileSearchInput, sort])

  const filesCountDisplay =
    filteredPassFiles.length === passFiles.length
      ? `(${passFiles.length})`
      : `(showing ${filteredPassFiles.length} of ${passFiles.length})`

  if (isFetchingPassFiles && passFiles.length === 0) {
    return (
      <div className="flex gap-2 items-center">
        <Spinner size="16px" />
        <p className="text-fg-muted text-sm">Loading files...</p>
      </div>
    )
  }

  return (
    <div>
      <h4
        onClick={() => setIsExpanded(!isExpanded)}
        className="mt-0 mb-2 text-sm font-medium text-fg cursor-pointer flex items-center gap-1.5 select-none pl-0.5 hover:text-accent transition-colors"
      >
        <span
          className={`inline-block transition-transform duration-200 text-[10px] text-fg-subtle ${isExpanded ? 'rotate-90' : 'rotate-0'}`}
        >
          ▶
        </span>

        <RenderIf condition={isFetchingPassFiles}>
          <Spinner size="16px" />
        </RenderIf>
        <span className="ml-2">
          Files captured during this pass {filesCountDisplay}
        </span>
      </h4>

      {isExpanded && passFiles.length > 0 && (
        <>
          <div className="mt-2 mb-2">
            <input
              type="text"
              placeholder="Search files by filename..."
              value={fileSearchInput}
              onChange={(e) => setFileSearchInput(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              className="field max-w-[400px] placeholder:text-fg-subtle"
            />
            <div className="flex flex-wrap gap-1.5 mt-2">
              {categoryCounts.map(([label, count]) => (
                <button
                  key={label}
                  type="button"
                  aria-pressed={category === label}
                  onClick={() =>
                    setCategory((current) => (current === label ? null : label))
                  }
                  className={`px-2 py-0.5 rounded-xs border text-xs cursor-pointer whitespace-nowrap transition-colors ${
                    category === label
                      ? 'border-accent bg-accent/10 text-accent'
                      : 'border-line bg-panel text-fg-muted hover:text-fg hover:border-fg-subtle'
                  }`}
                >
                  {label} ({count})
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-0 overflow-y-auto max-h-[33dvh] overflow-auto border border-line">
            <div className="sticky top-0 z-10 flex items-center px-3 py-2 bg-panel border-b border-line eyebrow min-w-[280px] select-none">
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <button
                  type="button"
                  onClick={() => toggleSort('name')}
                  className="flex-1 text-left uppercase cursor-pointer hover:text-fg"
                >
                  Name{sortArrow('name')}
                </button>
                <button
                  type="button"
                  onClick={() => toggleSort('size')}
                  className="w-16 text-right uppercase cursor-pointer hover:text-fg whitespace-nowrap"
                >
                  Size{sortArrow('size')}
                </button>
                <span className="w-24 text-right">Time</span>
              </div>
              <span aria-hidden className="ml-3 w-20 shrink-0" />
            </div>
            {filteredPassFiles.map((file, fileIndex, filteredFiles) => {
              const fileName = baseName(file) || 'Unknown file'

              return (
                <div
                  key={file.binaryDataId}
                  className={`flex items-center justify-between px-3 py-1.5 bg-ground hover:bg-panel text-[13px] min-w-[280px] box-border transition-colors duration-200 ${
                    fileIndex < filteredFiles.length - 1
                      ? 'border-b border-line-subtle'
                      : ''
                  }`}
                >
                  <div className="flex items-center gap-2 flex-1 min-w-0 overflow-hidden">
                    <span
                      className="text-fg text-ellipsis overflow-hidden whitespace-nowrap flex-1"
                      title={file.fileName || fileName}
                    >
                      {fileName}
                    </span>
                    <span className="w-16 text-right text-fg-muted font-mono text-xs whitespace-nowrap shrink-0 tabular-nums">
                      {formatBytes(file.sizeBytes)}
                    </span>
                    <span className="w-24 text-right text-fg-subtle font-mono text-xs whitespace-nowrap shrink-0 tabular-nums">
                      {file.timeRequested?.toLocaleTimeString() || ''}
                    </span>
                  </div>
                  <a
                    href="#"
                    onClick={(e) => {
                      e.preventDefault()
                      e.stopPropagation()
                      handleDownload(file.binaryData)
                    }}
                    className="ml-3 w-20 py-1 text-center rounded-xs no-underline text-xs whitespace-nowrap shrink-0 cursor-pointer inline-block transition-colors border border-line bg-panel text-fg hover:border-accent hover:text-accent"
                  >
                    Download
                  </a>
                </div>
              )
            })}
            {filteredPassFiles.length === 0 && (
              <div className="p-3 text-fg-muted text-[13px]">
                No files match &ldquo;{fileSearchInput}&rdquo;
              </div>
            )}
          </div>
        </>
      )}

      {arePassFilesLoaded && passFiles.length === 0 && (
        <p className="text-[13px] text-fg-muted mt-2">
          No files found for this pass.
        </p>
      )}
    </div>
  )
}
