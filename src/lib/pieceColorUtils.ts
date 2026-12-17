/**
 * Deterministic color assignment for piece IDs.
 * Each unique piece_id gets a consistent color based on a hash of the string.
 *
 * The avoid check (used for adjacent rows) also skips visually similar
 * families (e.g. avoiding yellow also avoids amber).
 */

const PIECE_COLORS = [
  {
    family: 'blue',
    bg: 'bg-blue-400/10',
    text: 'text-blue-300',
    hoverBg: 'hover:bg-blue-400/20',
  },
  {
    family: 'orange',
    bg: 'bg-orange-400/10',
    text: 'text-orange-300',
    hoverBg: 'hover:bg-orange-400/20',
  },
  {
    family: 'emerald',
    bg: 'bg-emerald-400/10',
    text: 'text-emerald-300',
    hoverBg: 'hover:bg-emerald-400/20',
  },
  {
    family: 'rose',
    bg: 'bg-rose-400/10',
    text: 'text-rose-300',
    hoverBg: 'hover:bg-rose-400/20',
  },
  {
    family: 'violet',
    bg: 'bg-violet-400/10',
    text: 'text-violet-300',
    hoverBg: 'hover:bg-violet-400/20',
  },
  {
    family: 'amber',
    bg: 'bg-amber-400/10',
    text: 'text-amber-300',
    hoverBg: 'hover:bg-amber-400/20',
  },
  {
    family: 'cyan',
    bg: 'bg-cyan-400/10',
    text: 'text-cyan-300',
    hoverBg: 'hover:bg-cyan-400/20',
  },
  {
    family: 'pink',
    bg: 'bg-pink-400/10',
    text: 'text-pink-300',
    hoverBg: 'hover:bg-pink-400/20',
  },
  {
    family: 'green',
    bg: 'bg-green-400/10',
    text: 'text-green-300',
    hoverBg: 'hover:bg-green-400/20',
  },
  {
    family: 'indigo',
    bg: 'bg-indigo-400/10',
    text: 'text-indigo-300',
    hoverBg: 'hover:bg-indigo-400/20',
  },
  {
    family: 'yellow',
    bg: 'bg-yellow-400/10',
    text: 'text-yellow-300',
    hoverBg: 'hover:bg-yellow-400/20',
  },
  {
    family: 'teal',
    bg: 'bg-teal-400/10',
    text: 'text-teal-300',
    hoverBg: 'hover:bg-teal-400/20',
  },
  {
    family: 'fuchsia',
    bg: 'bg-fuchsia-400/10',
    text: 'text-fuchsia-300',
    hoverBg: 'hover:bg-fuchsia-400/20',
  },
  {
    family: 'lime',
    bg: 'bg-lime-400/10',
    text: 'text-lime-300',
    hoverBg: 'hover:bg-lime-400/20',
  },
  {
    family: 'sky',
    bg: 'bg-sky-400/10',
    text: 'text-sky-300',
    hoverBg: 'hover:bg-sky-400/20',
  },
  {
    family: 'red',
    bg: 'bg-red-400/10',
    text: 'text-red-300',
    hoverBg: 'hover:bg-red-400/20',
  },
  {
    family: 'purple',
    bg: 'bg-purple-400/10',
    text: 'text-purple-300',
    hoverBg: 'hover:bg-purple-400/20',
  },
] as const

export type PieceColor = (typeof PIECE_COLORS)[number]

/**
 * Families that look visually similar to each other.
 * When avoiding a color, we also avoid its similar siblings.
 */
const SIMILAR_FAMILIES: Record<string, string[]> = {
  yellow: ['amber'],
  amber: ['yellow'],
  teal: ['cyan', 'sky'],
  cyan: ['teal', 'sky'],
  sky: ['cyan', 'teal'],
  green: ['emerald', 'lime'],
  emerald: ['green'],
  lime: ['green'],
  pink: ['rose', 'fuchsia'],
  rose: ['pink'],
  fuchsia: ['pink'],
  violet: ['purple'],
  purple: ['violet'],
  indigo: ['blue'],
  blue: ['indigo'],
  red: ['orange'],
  orange: ['red'],
}

/**
 * Simple string hash function (djb2) to produce a deterministic index.
 */
function hashString(str: string): number {
  let hash = 5381
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 33) ^ str.charCodeAt(i)
  }
  return Math.abs(hash)
}

/**
 * Computes the sequentially-adjusted piece colors for a list of passes.
 * Each color avoids the previous row's piece color (and visually similar
 * families). If adjacent passes share the same piece_id, avoidance is skipped
 * so the same ID always renders the same color when it repeats consecutively.
 */
export function computePieceColors(
  passes: ReadonlyArray<{ piece_id?: string }>
): (PieceColor | undefined)[] {
  const colors: (PieceColor | undefined)[] = []
  for (let i = 0; i < passes.length; i++) {
    const pieceId = passes[i].piece_id
    if (!pieceId) {
      colors.push(undefined)
      continue
    }
    const samePieceAsPrev = i > 0 && passes[i - 1].piece_id === pieceId
    const avoidColor = samePieceAsPrev ? undefined : colors[i - 1]
    colors.push(getPieceColor(pieceId, avoidColor))
  }
  return colors
}

/**
 * Returns a consistent color for a given piece_id based on its hash.
 *
 * Pass `avoid` (the color of the previous row's piece) to guarantee the
 * returned color is visually distinct from its immediate neighbor. This also
 * skips colors that are visually similar to the avoided color (e.g. avoiding
 * yellow also skips amber).
 */
export function getPieceColor(pieceId: string, avoid?: PieceColor): PieceColor {
  const index = hashString(pieceId) % PIECE_COLORS.length
  const color = PIECE_COLORS[index]
  if (!avoid) return color

  const avoidFamily = avoid.family
  const avoidSet = new Set([
    avoidFamily,
    ...(SIMILAR_FAMILIES[avoidFamily] ?? []),
  ])
  const colorFamily = color.family

  if (avoidSet.has(colorFamily)) {
    for (let offset = 1; offset < PIECE_COLORS.length; offset++) {
      const candidate = PIECE_COLORS[(index + offset) % PIECE_COLORS.length]
      if (!avoidSet.has(candidate.family)) return candidate
    }
  }
  return color
}
