import React from 'react'

interface RunStep {
  name: string
  start: string
  end: string
  duration_ms: number
}

interface RunData {
  success: boolean
  err_string?: string
  start: string
  end: string
  duration_ms: number
  runs: RunStep[][]
}

interface RunsTableProps {
  runData: RunData
}

const RunsTable: React.FC<RunsTableProps> = ({ runData }) => {
  // Flatten the runs data for the table
  const tableData = runData.runs.flat().map((step, index) => ({
    id: index,
    name: step.name,
    start: new Date(step.start).toLocaleString(),
    end: new Date(step.end).toLocaleString(),
    duration: `${(step.duration_ms / 1000).toFixed(2)}s`,
    duration_ms: step.duration_ms,
  }))

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString()
  }

  const formatDuration = (ms: number) => {
    return `${(ms / 1000).toFixed(2)}s`
  }

  return (
    <div className="text-fg">
      <h2 className="text-lg text-fg">Run Details</h2>

      <div className="flex flex-col gap-2 text-sm">
        <div className={runData.success ? 'text-success' : 'text-danger'}>
          <strong>Status:</strong> {runData.success ? 'Success' : 'Failed'}
        </div>
        {runData.err_string && (
          <div className="my-2 rounded-xs border border-danger/30 bg-danger/10 p-3 text-xs leading-snug break-words text-danger">
            <strong>Error:</strong> {runData.err_string}
          </div>
        )}
        <div className="flex flex-wrap gap-x-6 gap-y-1 font-mono tabular-nums text-fg-muted">
          <span>
            <strong>Start:</strong> {formatDate(runData.start)}
          </span>
          <span>
            <strong>End:</strong> {formatDate(runData.end)}
          </span>
          <span>
            <strong>Total Duration:</strong>{' '}
            {formatDuration(runData.duration_ms)}
          </span>
        </div>
      </div>

      <div className="mt-5 overflow-x-auto border border-line">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-panel">
              <th className="p-3 text-left border-b border-line eyebrow font-medium">
                Step Name
              </th>
              <th className="p-3 text-left border-b border-line eyebrow font-medium">
                Start Time
              </th>
              <th className="p-3 text-left border-b border-line eyebrow font-medium">
                End Time
              </th>
              <th className="p-3 text-left border-b border-line eyebrow font-medium">
                Duration
              </th>
            </tr>
          </thead>
          <tbody>
            {tableData.map((row) => (
              <tr
                key={row.id}
                className="border-b border-line-subtle hover:bg-panel-hover"
              >
                <td className="p-2.5">{row.name}</td>
                <td className="p-2.5 font-mono tabular-nums text-fg-muted">
                  {row.start}
                </td>
                <td className="p-2.5 font-mono tabular-nums text-fg-muted">
                  {row.end}
                </td>
                <td className="p-2.5 font-mono tabular-nums">{row.duration}</td>
              </tr>
            ))}
            {tableData.length === 0 && (
              <tr>
                <td colSpan={4} className="p-5 text-center text-fg-subtle">
                  No data available
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default RunsTable
