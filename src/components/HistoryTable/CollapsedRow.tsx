import { formatDurationMsText } from '../../lib/videoUtils'
import {
  formatSelectedZones,
  getExecutionTimeMs,
  isInProgress,
} from '../../lib/passUtils'
import { StatusBadge } from '../StatusBadge'
import { useMemo, useState } from 'react'
import { usePass } from '../../lib/contexts/PassContext'
import { useSinglePass } from '../../lib/contexts/SinglePassContext.tsx'
import { PieceColor } from '../../lib/pieceColorUtils.ts'

interface CollapsedRowProps {
  isExpanded: boolean
  toggleRowExpansion: () => void
  pieceColor?: PieceColor
}

const formatTimeRange = (start: Date, end: Date | null): string => {
  const hm = (d: Date) => {
    const h = d.getHours() % 12 || 12
    const m = String(d.getMinutes()).padStart(2, '0')
    return `${h}:${m}`
  }
  const period = (d: Date) => (d.getHours() >= 12 ? 'PM' : 'AM')
  if (!end) return `${hm(start)} ${period(start)}`
  return period(start) === period(end)
    ? `${hm(start)} – ${hm(end)} ${period(end)}`
    : `${hm(start)} ${period(start)} – ${hm(end)} ${period(end)}`
}

const COPY_ICON_PATH =
  'M19,21H8V7H19M19,5H8A2,2 0 0,0 6,7V21A2,2 0 0,0 8,23H19A2,2 0 0,0 21,21V7A2,2 0 0,0 19,5M16,1H4A2,2 0 0,0 2,3V17H4V3H16V1Z'
const CHECK_ICON_PATH =
  'M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z'

const CopyIdButton = ({
  value,
  label,
  className,
}: {
  value: string
  label: string
  className: string
}) => {
  const [copied, setCopied] = useState(false)
  return (
    <button
      onClick={(e) => {
        e.stopPropagation()
        navigator.clipboard.writeText(value)
        setCopied(true)
        setTimeout(() => setCopied(false), 1500)
      }}
      className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-xs font-mono text-[11px] tabular-nums transition-colors duration-150 ${copied ? 'bg-success/10 text-success' : className}`}
      title={`Copy ${label}: ${value}`}
    >
      <span>{value.substring(0, 8)}</span>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        className="size-3 fill-current opacity-70"
      >
        <path d={copied ? CHECK_ICON_PATH : COPY_ICON_PATH} />
      </svg>
    </button>
  )
}

export const CollapsedRow = ({
  isExpanded,
  toggleRowExpansion,
  pieceColor,
}: CollapsedRowProps) => {
  const { passNotes, passDiagnoses } = usePass()
  const { pass, isIncomplete } = useSinglePass()
  const [errorsExpanded, setErrorsExpanded] = useState<boolean>(false)
  const passNotesData = passNotes.get(pass.pass_id) || []
  const execMs = useMemo(() => {
    return getExecutionTimeMs(pass)
  }, [pass])

  return (
    <tr
      className={`group/row cursor-pointer transition-colors duration-100 ${isExpanded ? 'bg-panel' : 'hover:bg-panel/60'}`}
      onClick={() => toggleRowExpansion()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          toggleRowExpansion()
        }
      }}
      aria-expanded={isExpanded}
      aria-label={`${
        isExpanded ? 'Collapse' : 'Expand'
      } details for pass from ${pass.start.toLocaleTimeString()}`}
    >
      <td
        className={`w-5 ${isExpanded ? 'shadow-[inset_2px_0_0_var(--color-accent)]' : ''}`}
      >
        <svg
          viewBox="0 0 16 16"
          aria-hidden="true"
          className={`size-3 transition-transform duration-200 ${isExpanded ? 'rotate-90 text-accent' : 'text-fg-subtle group-hover/row:text-fg-muted'}`}
        >
          <path
            d="M6 3.5 10.5 8 6 12.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="square"
          />
        </svg>
      </td>
      <td className="text-xs">
        {pass.pass_id ? (
          <div className="flex items-center gap-1">
            <CopyIdButton
              value={pass.pass_id}
              label="pass ID"
              className="bg-panel text-fg-muted hover:text-fg hover:bg-panel-hover"
            />
            {(() => {
              const hasNotes =
                passNotesData.length > 0 && passNotesData[0].note_text.trim()
              const diagnosisData = passDiagnoses.get(pass.pass_id)
              const hasDiagnosis =
                diagnosisData && (diagnosisData.symptom || diagnosisData.cause)

              if (hasNotes || hasDiagnosis) {
                const titleParts: string[] = []

                if (hasNotes) {
                  const noteTexts = passNotesData
                    .filter((n) => n.note_text.trim())
                    .map((n) => n.note_text.trim())
                  titleParts.push(
                    noteTexts.length === 1
                      ? `Note: ${noteTexts[0]}`
                      : `Notes:\n${noteTexts.map((t, i) => `${i + 1}. ${t}`).join('\n')}`
                  )
                }

                if (hasDiagnosis) {
                  const diagParts: string[] = ['Diagnosis:']
                  if (diagnosisData.symptom)
                    diagParts.push(`  Symptom: ${diagnosisData.symptom}`)
                  if (diagnosisData.cause)
                    diagParts.push(`  Cause: ${diagnosisData.cause}`)
                  titleParts.push(diagParts.join('\n'))
                }

                return (
                  <span
                    className="text-lg flex items-center"
                    title={titleParts.join('\n\n')}
                  >
                    📝
                  </span>
                )
              }
              return null
            })()}
          </div>
        ) : (
          '—'
        )}
      </td>
      <td className="text-xs">
        {pass.piece_id ||
        pass.piece_type ||
        pass.piece_model ||
        pass.piece_serial ? (
          <div className="flex flex-col gap-1 items-start leading-tight">
            {(pass.piece_type || pass.piece_model) && (
              <span className="text-fg">
                {[pass.piece_type, pass.piece_model].filter(Boolean).join(' ')}
              </span>
            )}
            {pass.piece_serial && (
              <span className="font-mono text-[11px] text-fg-subtle">
                SN {pass.piece_serial}
              </span>
            )}
            {pass.piece_id && (
              <CopyIdButton
                value={pass.piece_id}
                label="piece ID"
                className={
                  pieceColor
                    ? `${pieceColor.bg} ${pieceColor.hoverBg} ${pieceColor.text}`
                    : 'bg-panel text-fg-muted hover:text-fg hover:bg-panel-hover'
                }
              />
            )}
          </div>
        ) : (
          '—'
        )}
      </td>
      <td>
        <StatusBadge pass={pass} isIncomplete={isIncomplete} />
      </td>
      <td className="font-mono tabular-nums text-xs whitespace-nowrap">
        {formatTimeRange(pass.start, isInProgress(pass) ? null : pass.end)}
      </td>
      <td className="font-mono tabular-nums text-xs text-fg-muted">
        {isInProgress(pass)
          ? '—'
          : formatDurationMsText(pass.end.getTime() - pass.start.getTime())}
      </td>
      <td className="font-mono tabular-nums text-xs text-fg-muted">
        {isInProgress(pass) ? '—' : formatDurationMsText(execMs)}
      </td>
      <td>
        {pass.pass_mode ? (
          <span className="inline-block px-2 py-0.5 border border-line rounded-xs text-[11px] uppercase tracking-wider text-fg-muted">
            {pass.pass_mode}
          </span>
        ) : (
          '—'
        )}
      </td>
      <td className="font-mono tabular-nums text-xs text-fg-muted">
        {pass.steps ? pass.steps.length : '—'}
      </td>
      <td className="font-mono tabular-nums text-xs text-fg-muted">
        {formatSelectedZones(pass.selected_zones)}
      </td>
      <td className="font-mono tabular-nums text-xs text-fg-muted">
        {pass.selected_num_rounds !== undefined
          ? pass.selected_num_rounds
          : '—'}
      </td>
      <td className="max-w-[360px]">
        {pass.err_string ? (
          <div className="flex flex-col items-start gap-1">
            <span
              className="block max-w-full font-mono text-[11px] leading-snug text-danger break-words whitespace-pre-wrap"
              title={pass.err_string}
            >
              {errorsExpanded
                ? pass.err_string
                : pass.err_string.length > 200
                  ? `${pass.err_string.substring(0, 200)}...`
                  : pass.err_string}
            </span>
            {pass.err_string.length > 200 && (
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  setErrorsExpanded(!errorsExpanded)
                }}
                className="text-[11px] text-fg-muted underline decoration-line underline-offset-2 hover:text-fg"
              >
                {errorsExpanded ? 'Show less' : 'Show more'}
              </button>
            )}
          </div>
        ) : (
          <span className="text-fg-subtle">—</span>
        )}
      </td>
    </tr>
  )
}
