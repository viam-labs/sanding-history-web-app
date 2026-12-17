import React from 'react'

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
    <div className="flex flex-col gap-1.5">
      <span className="eyebrow">Sanding Speed</span>
      <span className="relative group cursor-default inline-block px-2 py-1 border border-line rounded-xs font-mono tabular-nums text-xs text-fg break-all">
        {fmt(speedKmh)} km/h
        <span className="absolute left-0 -bottom-7 hidden group-hover:block text-xs text-fg bg-panel border border-line px-2 py-1 rounded-xs whitespace-nowrap z-10">
          {fmt(speedMps)} m/s
        </span>
      </span>
    </div>
  )
}
