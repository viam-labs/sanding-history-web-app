import Spinner from './Spinner'

interface LoadingIndicatorProps {
  loadingText: string
}

export const LoadingIndicator = ({ loadingText }: LoadingIndicatorProps) => {
  return (
    <div className="flex flex-col items-center justify-center gap-3 p-5 text-fg-muted">
      <Spinner size="24px" />
      <div className="text-sm">{loadingText}</div>
    </div>
  )
}
