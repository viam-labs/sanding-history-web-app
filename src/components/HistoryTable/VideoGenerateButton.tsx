import React from 'react'

interface VideoGenerateButtonProps {
  isPolling: boolean
  onGenerate: () => void
  disabled?: boolean
}

export const VideoGenerateButton: React.FC<VideoGenerateButtonProps> = ({
  isPolling,
  onGenerate,
  disabled = false,
}) => {
  return (
    <>
      <button
        type="button"
        className="btn-secondary px-2 py-1.5 text-xs flex items-center justify-center gap-1.5"
        onClick={onGenerate}
        disabled={isPolling || disabled}
      >
        {isPolling ? 'Generating...' : 'Generate'}
      </button>
      {isPolling && (
        <div className="text-[9px] text-fg-subtle text-center">
          This can take a few minutes
        </div>
      )}
    </>
  )
}
