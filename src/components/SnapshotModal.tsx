import React from 'react'
import SnapshotComponent from './Snapshot/Snapshot'
import { SnapshotProto } from '@viamrobotics/visualization/lib'
import { ModalCloseButton, ModalOverlay } from './Modal'

interface SnapshotModalProps {
  close: () => void
  snapshot: SnapshotProto
}

const SnapshotModal: React.FC<SnapshotModalProps> = ({ close, snapshot }) => {
  return (
    <ModalOverlay onClose={close}>
      <div className="rounded-xs border border-line bg-panel p-8 min-w-[90vw] min-h-[85vh] max-w-[98vw] max-h-[98vh] w-[90vw] h-[85vh] overflow-y-auto relative">
        <ModalCloseButton onClick={close} className="absolute top-4 right-6" />
        <div className="w-full h-full">
          <SnapshotComponent snapshot={snapshot} />
        </div>
      </div>
    </ModalOverlay>
  )
}

export default SnapshotModal
