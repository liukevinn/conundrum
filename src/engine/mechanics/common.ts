/** Shared helpers for mechanic modules. Pure, UI-free. */

const EPS = 1e-9

/**
 * Midrank percentile of `value` among `all` (which includes the player's own entry):
 * (others strictly worse + ½ × others tied) / others. Higher is better; equal values share a percentile.
 */
export function rankPercentile(value: number, all: ArrayLike<number>): number {
  const n = all.length
  if (n <= 1) return 100
  let worse = 0
  let tied = -1 // don't count the player's own entry
  for (let i = 0; i < n; i++) {
    if (all[i] < value - EPS) worse++
    else if (all[i] <= value + EPS) tied++
  }
  return (100 * (worse + 0.5 * Math.max(0, tied))) / (n - 1)
}

/** Count how many crowd members a percentile represents ("outwitted N minds"). */
export const outwittedCount = (percentile: number, crowdSize: number): number =>
  Math.round((percentile / 100) * Math.max(0, crowdSize - 1))

export function countBy<T>(items: readonly T[], key: (t: T) => number, size: number): number[] {
  const counts = new Array<number>(size).fill(0)
  for (const it of items) {
    const k = key(it)
    if (k >= 0 && k < size) counts[k]++
  }
  return counts
}

export const fmt = (n: number): string => Math.round(n).toLocaleString('en-US')
export const pctStr = (x: number): string => `${Math.round(x)}%`
export const mean = (xs: readonly number[]): number => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0)

export const plural = (n: number, one: string, many = `${one}s`): string => `${fmt(n)} ${n === 1 ? one : many}`
