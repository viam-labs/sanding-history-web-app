import React from 'react'

interface VideoStoreHeaderProps {
  storeName: string
}

export const VideoStoreHeader: React.FC<VideoStoreHeaderProps> = ({
  storeName,
}) => {
  return (
    <>
      <div
        className="eyebrow text-[10px] px-0 py-0.5 border-b border-line-subtle flex items-center mb-3 overflow-hidden text-ellipsis whitespace-nowrap"
        title={`Video from: ${storeName}`}
      >
        <span className="text-base shrink-0">🎬</span>
        <span className="ml-1.5 overflow-hidden text-ellipsis whitespace-nowrap">
          {storeName}
        </span>
      </div>
    </>
  )
}
