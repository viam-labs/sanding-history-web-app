import React from 'react'
import { LabeledValue } from './LabeledValue'

export interface SandingSpeedProps {
  execMs: number
  sandingDistanceMm: number | undefined
}

export const SandingSpeed: React.FC<SandingSpeedProps> = ({
  execMs,
  sandingDistanceMm,
}) => {
  if (sandingDistanceMm === undefined || execMs <= 0) return null
  const speedMps = sandingDistanceMm / 1000 / (execMs / 1000)
  const speedKmh = (speedMps / 1000) * (60 * 60)
  const fmt = (v: number) =>
    v.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  return (
    <LabeledValue label="Sanding Speed">
      <span className="relative group cursor-default">
        {fmt(speedKmh)} km/h
        <span className="absolute -left-2 -bottom-8 hidden group-hover:block text-xs text-fg bg-panel border border-line px-2 py-1 rounded-xs whitespace-nowrap z-10">
          {fmt(speedMps)} m/s
        </span>
      </span>
    </LabeledValue>
  )
}
