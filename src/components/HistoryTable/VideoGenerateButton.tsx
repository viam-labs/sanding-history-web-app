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
        className={`px-2 py-1.5 text-xs border rounded-xs transition-colors duration-200 flex items-center justify-center gap-1.5 ${
          isPolling || disabled
            ? 'border-line bg-panel text-fg-subtle cursor-not-allowed'
            : 'border border-line bg-panel text-fg hover:border-accent hover:text-accent cursor-pointer'
        }`}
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
