import React from 'react'
import SnapshotComponent from './Snapshot/Snapshot'
import { SnapshotProto } from '@viamrobotics/visualization/lib'
import { useEffect } from 'react'

interface SnapshotModalProps {
  close: () => void
  snapshot: SnapshotProto
}

const SnapshotModal: React.FC<SnapshotModalProps> = ({ close, snapshot }) => {
  useEffect(() => {
    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        close()
      }
    }

    document.addEventListener('keydown', handleEscapeKey)

    return () => {
      document.removeEventListener('keydown', handleEscapeKey)
    }
  }, [])

  return (
    <div
      className="fixed inset-0 z-1000 flex items-center justify-center bg-black/70 backdrop-blur-sm w-screen h-screen"
      onClick={close}
    >
      <div
        className="rounded-xs border border-line bg-panel p-8 min-w-[90vw] min-h-[85vh] max-w-[98vw] max-h-[98vh] w-[90vw] h-[85vh] overflow-y-auto relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={close}
          className="absolute top-4 right-6 flex h-8 w-8 cursor-pointer items-center justify-center rounded-xs border-none bg-transparent text-[28px] leading-none text-fg-muted transition-colors hover:bg-panel-hover hover:text-fg"
          aria-label="Close"
        >
          &times;
        </button>
        <div className="w-full h-full">
          <SnapshotComponent snapshot={snapshot} />
        </div>
      </div>
    </div>
  )
}

export default SnapshotModal
