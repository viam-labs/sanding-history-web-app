import React from 'react'
import { formatDurationMs } from '../../lib/uiUtils'
import { DayAggregateData } from '../../lib/dayAggregates'

export type { DayAggregateData }

interface DaySummaryHeaderProps {
  data: DayAggregateData
  colSpan?: number
}

export const DaySummaryHeader: React.FC<DaySummaryHeaderProps> = ({
  data,
  colSpan = 12,
}) => {
  const {
    totalFactoryTime,
    totalExecutionTime,
    totalOtherStepsTime,
    totalPassCount,
    executionPercentage,
    formattedDate,
    symptomCounts,
    causeCounts,
  } = data

  const stats: { label: string; value: React.ReactNode }[] = [
    { label: 'Passes', value: String(totalPassCount) },
    { label: 'Total time', value: formatDurationMs(totalFactoryTime) },
    { label: 'Executing', value: formatDurationMs(totalExecutionTime) },
    { label: 'Other steps', value: formatDurationMs(totalOtherStepsTime) },
    { label: 'Execution', value: `${executionPercentage.toFixed(1)}%` },
  ]

  return (
    <tr>
      <td colSpan={colSpan} className="bg-ground pt-8 pb-3 border-b-line">
        <div className="flex items-end justify-between gap-6 flex-wrap">
          <div className="border-l border-accent pl-3">
            <div className="eyebrow">Day</div>
            <div className="text-xl font-light tracking-tight text-fg whitespace-nowrap">
              {formattedDate}
            </div>
          </div>
          <div className="flex items-stretch border border-line divide-x divide-line bg-panel">
            {stats.map(({ label, value }) => (
              <div key={label} className="px-4 py-2 min-w-[92px]">
                <div className="eyebrow mb-1">{label}</div>
                <div className="font-mono tabular-nums text-sm text-fg">
                  {value}
                </div>
              </div>
            ))}
            <DiagnosisCounts label="Symptoms" counts={symptomCounts} />
            <DiagnosisCounts label="Causes" counts={causeCounts} />
          </div>
        </div>
      </td>
    </tr>
  )
}

const DiagnosisCounts = ({
  label,
  counts,
}: {
  label: string
  counts: Map<string, number>
}) => (
  <div className="px-4 py-2 min-w-[120px] max-w-[220px]">
    <div className="eyebrow mb-1">{label}</div>
    {counts.size > 0 ? (
      <ul className="text-[11px] leading-snug text-fg-muted">
        {Array.from(counts.entries())
          .sort((a, b) => b[1] - a[1])
          .map(([name, count]) => (
            <li key={name} className="flex justify-between gap-3">
              <span className="truncate">{name}</span>
              <span className="font-mono tabular-nums text-fg">{count}</span>
            </li>
          ))}
      </ul>
    ) : (
      <div className="text-sm text-fg-subtle">—</div>
    )}
  </div>
)

export default DaySummaryHeader
