import React from 'react'
import Spinner from './Spinner'
import { ModalOverlay } from './Modal'

interface LoadingModalProps {
  loadingText?: string
}

const LoadingModal: React.FC<LoadingModalProps> = ({
  loadingText = 'Loading...',
}) => {
  return (
    <ModalOverlay>
      <div className="rounded-xs border border-line bg-panel p-12">
        <div className="flex flex-col items-center justify-center gap-6">
          <Spinner size="48px" />
          <div className="text-base text-fg-muted">{loadingText}</div>
        </div>
      </div>
    </ModalOverlay>
  )
}

export default LoadingModal
