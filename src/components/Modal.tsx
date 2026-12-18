import { ReactNode, useEffect } from 'react'

/**
 * Full-screen backdrop for a modal. When `onClose` is given, clicking the
 * backdrop itself (not its children) or pressing Escape calls it.
 */
export const ModalOverlay = ({
  onClose,
  children,
}: {
  onClose?: () => void
  children: ReactNode
}) => {
  useEffect(() => {
    if (!onClose) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  return (
    <div
      data-testid="modal-overlay"
      className="fixed inset-0 z-1000 flex items-center justify-center bg-black/70 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.()
      }}
    >
      {children}
    </div>
  )
}

export const ModalCloseButton = ({
  onClick,
  className = '',
}: {
  onClick: () => void
  className?: string
}) => (
  <button
    type="button"
    aria-label="Close"
    onClick={onClick}
    className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-xs text-2xl leading-none text-fg-muted transition-colors hover:bg-panel-hover hover:text-fg ${className}`}
  >
    ×
  </button>
)
