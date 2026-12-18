import { Pass } from '../lib/types'
import { getPassStatusLabel } from '../lib/passUtils'

const STATUS_CLASSNAMES: Record<string, string> = {
  Success: 'text-success bg-success/10 border-success/25',
  Failed: 'text-danger bg-danger/10 border-danger/25',
  Cancelled: 'text-warning bg-warning/10 border-warning/25',
  Incomplete: 'text-warning bg-warning/10 border-warning/25',
  'In Progress': 'text-info bg-info/10 border-info/25',
}

export const StatusBadge = (props: { pass: Pass; isIncomplete: boolean }) => {
  const label = getPassStatusLabel(props.pass, props.isIncomplete)
  const className = STATUS_CLASSNAMES[label] ?? STATUS_CLASSNAMES.Success
  return (
    <span
      className={`inline-flex items-center gap-1.5 w-[104px] px-2 py-1 border rounded-xs text-xs font-medium whitespace-nowrap ${className}`}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {label}
    </span>
  )
}
