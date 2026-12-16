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
    }, 300) // 300ms delay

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
        <p className="text-gray-500 text-sm">Loading files...</p>
      </div>
    )
  }

  return (
    <div className="pass-files-section">
      <h4
        onClick={() => setIsExpanded(!isExpanded)}
        className="cursor-pointer flex items-center gap-1.5 select-none pl-0.5"
      >
        <span
          className={`inline-block transition-transform duration-200 text-[10px] ${isExpanded ? 'rotate-90' : 'rotate-0'}`}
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
          <div className="mt-2 ml-3 mb-2">
            <input
              type="text"
              placeholder="Search files by filename..."
              value={fileSearchInput}
              onChange={(e) => setFileSearchInput(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              className="w-fit min-w-[250px] max-w-[400px] px-2.5 py-1.5 text-[13px] border border-gray-200 rounded box-border bg-white"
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
                  className={`px-2 py-0.5 rounded-full border text-xs cursor-pointer whitespace-nowrap ${
                    category === label
                      ? 'bg-blue-500 border-blue-500 text-white'
                      : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {label} ({count})
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-0 overflow-y-auto max-h-[33dvh] overflow-auto border-t border-gray-200 ml-2">
            <div className="sticky top-0 z-10 flex items-center px-1.5 py-1 bg-gray-100 border-b border-gray-200 text-xs font-medium text-gray-600 min-w-[280px] select-none">
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <button
                  type="button"
                  onClick={() => toggleSort('name')}
                  className="flex-1 text-left cursor-pointer hover:text-gray-900"
                >
                  Name{sortArrow('name')}
                </button>
                <button
                  type="button"
                  onClick={() => toggleSort('size')}
                  className="w-16 text-right cursor-pointer hover:text-gray-900 whitespace-nowrap"
                >
                  Size{sortArrow('size')}
                </button>
                <span className="w-20 text-right">Time</span>
              </div>
              <span aria-hidden className="invisible ml-3 px-2 text-xs">
                Download
              </span>
            </div>
            {filteredPassFiles.map((file, fileIndex, filteredFiles) => {
              const fileName = baseName(file) || 'Unknown file'

              return (
                <div
                  key={file.binaryDataId}
                  className={`flex items-center justify-between px-1.5 py-1 bg-gray-50 hover:bg-gray-100 text-[13px] min-w-[280px] box-border transition-colors duration-200 ${
                    fileIndex < filteredFiles.length - 1
                      ? 'border-b border-gray-200'
                      : ''
                  }`}
                >
                  <div className="flex items-center gap-2 flex-1 min-w-0 overflow-hidden">
                    <span
                      className="text-gray-700 text-ellipsis overflow-hidden whitespace-nowrap flex-1"
                      title={file.fileName || fileName}
                    >
                      {fileName}
                    </span>
                    <span className="w-16 text-right text-gray-500 text-xs whitespace-nowrap shrink-0 tabular-nums">
                      {formatBytes(file.sizeBytes)}
                    </span>
                    <span className="w-20 text-right text-gray-400 text-xs whitespace-nowrap shrink-0 tabular-nums">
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
                    className="ml-3 px-2 py-1.5 bg-blue-500 text-white rounded no-underline text-xs whitespace-nowrap shrink-0 cursor-pointer inline-block border-none hover:bg-blue-600"
                  >
                    Download
                  </a>
                </div>
              )
            })}
            {filteredPassFiles.length === 0 && (
              <div className="p-3 text-gray-500 text-[13px]">
                No files match &ldquo;{fileSearchInput}&rdquo;
              </div>
            )}
          </div>
        </>
      )}

      {arePassFilesLoaded && passFiles.length === 0 && (
        <p className="text-[13px] text-gray-500 mt-2 pl-8">
          No files found for this pass.
        </p>
      )}
    </div>
  )
}
