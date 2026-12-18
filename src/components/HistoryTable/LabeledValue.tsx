import { ReactNode } from 'react'

export const LabeledValue = ({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) => (
  <div className="flex flex-col gap-1.5">
    <span className="eyebrow">{label}</span>
    <span className="inline-block px-2 py-1 border border-line rounded-xs font-mono tabular-nums text-xs text-fg break-all">
      {children}
    </span>
  </div>
)
