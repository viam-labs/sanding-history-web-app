import { formatDurationMsText } from './videoUtils'

/**
 * Formats a duration from milliseconds to a string like "Xh Ym" or "Ym".
 * Includes a tooltip showing the duration in minutes.
 * @param ms - The duration in milliseconds.
 * @returns A JSX element with the formatted duration.
 */
export const formatDurationMs = (ms: number): JSX.Element => {
  return (
    <span title={`${Math.floor(ms / 60000)} minutes`}>
      {formatDurationMsText(ms)}
    </span>
  )
}

/**
 * Constructs a URL to the Viam app logs page filtered to a specific time range.
 * @param startTime - The start time for the logs.
 * @param endTime - The end time for the logs.
 * @param machineId - The machine ID.
 * @param organizationId - The organization ID.
 * @returns A URL string to the Viam logs page.
 */
export const constructStepLogUrl = (
  startTime: Date,
  endTime: Date,
  machineId: string,
  organizationId: string
): string => {
  const startParam = encodeURIComponent(startTime.toISOString())
  const endParam = encodeURIComponent(endTime.toISOString())

  return `https://app.viam.com/machine/${machineId}/logs?start=${startParam}&end=${endParam}&org=${organizationId}`
}

const BYTE_UNITS = ['byte', 'kilobyte', 'megabyte', 'gigabyte'] as const

/**
 * Formats a byte count with decimal (1000-based) units, e.g. 52_000 → "52 kB".
 */
export const formatBytes = (bytes: number): string => {
  const exponent = Math.min(
    Math.floor(Math.log10(Math.max(bytes, 1)) / 3),
    BYTE_UNITS.length - 1
  )
  return new Intl.NumberFormat(undefined, {
    style: 'unit',
    unit: BYTE_UNITS[exponent],
    unitDisplay: 'short',
    maximumFractionDigits: 1,
  }).format(bytes / 1000 ** exponent)
}
