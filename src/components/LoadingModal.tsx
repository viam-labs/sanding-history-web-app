import React from 'react'

interface LoadingModalProps {
  loadingText?: string
}

const LoadingModal: React.FC<LoadingModalProps> = ({
  loadingText = 'Loading...',
}) => {
  return (
    <div className="fixed inset-0 w-screen h-screen bg-black/70 backdrop-blur-sm z-1000 flex items-center justify-center">
      <div className="rounded-xs border border-line bg-panel p-12">
        <div className="flex flex-col items-center justify-center gap-6">
          <div className="w-12 h-12 border-2 border-line border-t-accent rounded-full animate-spin" />
          <div className="text-base text-fg-muted">{loadingText}</div>
        </div>
      </div>
    </div>
  )
}

export default LoadingModal
