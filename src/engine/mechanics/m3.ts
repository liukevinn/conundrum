import { exponential, randInt, type Rng } from '../rng'
import type { M3Pick, M3Puzzle, Mechanic } from '../types'
import { fmt, rankPercentile } from './common'

const CLEVER = [7, 13, 17, 23, 37, 42, 69]

/** counts[v] = how many picked v (index 0 unused). */
export function valueCounts(crowd: readonly number[], n: number): number[] {
  const c = new Array<number>(n + 1).fill(0)
  for (const v of crowd) if (v >= 1 && v <= n) c[v]++
  return c
}

/**
 * Ranking key, lower is better: unique picks ascending, then shared picks by crowd size ascending, then value.
 */
export const rankKey = (v: number, count: number, n: number): number => (count <= 1 ? v : count * (n + 1) + v)

export function lowestUnique(counts: number[]): number | null {
  for (let v = 1; v < counts.length; v++) if (counts[v] === 1) return v
  return null
}

export function leastCrowded(counts: number[]): number {
  let best = 1
  for (let v = 2; v < counts.length; v++) if (counts[v] > 0 && (counts[best] === 0 || counts[v] < counts[best])) best = v
  return best
}

export const M3: Mechanic<M3Puzzle, M3Pick> = {
  id: 'M3',
  name: 'Lowest Unique',
  input: 'numpad',
  trait: 'Contrarian',

  generateCrowd(pz, rng: Rng, n) {
    const N = pz.n
    const clever = CLEVER.filter((v) => v <= N)
    const out: number[] = []
    for (let i = 0; i < n; i++) {
      const r = rng()
      let v: number
      if (r < 0.45) {
        // Skewed low, but almost nobody dares 1 or 2.
        do v = 1 + Math.floor(exponential(rng, N / 6))
        while (v > N || (v <= 2 && rng() < 0.85))
      } else if (r < 0.75 || clever.length === 0) v = randInt(rng, 1, N)
      else v = clever[Math.floor(rng() * clever.length)]
      out.push(v)
    }
    return out
  },

  score(pick, crowd, pz) {
    const c = valueCounts(crowd, pz.n)
    return rankKey(pick, c[pick], pz.n)
  },

  percentile(pick, crowd, pz) {
    const c = valueCounts(crowd, pz.n)
    return rankPercentile(
      -rankKey(pick, c[pick], pz.n),
      crowd.map((v) => -rankKey(v, c[v], pz.n)),
    )
  },

  lockInRead(pick, crowd, pz) {
    const c = valueCounts(crowd, pz.n)
    const lu = lowestUnique(c)
    if (c[pick] <= 1) {
      if (lu === pick) return `Right now you're **unique**, and the lowest unique number. Hold your breath.`
      return `Right now you're **unique**. But ${lu} is lower and also alone.`
    }
    const others = c[pick] - 1
    const tail = lu === null ? ' Nobody is unique, so the emptiest number wins.' : ` Lowest unique so far: ${lu}.`
    return `Right now you're **shared with ${fmt(others)} ${others === 1 ? 'other' : 'others'}**.${tail}`
  },

  chart(pick, crowd, pz, friends) {
    const bin = Math.max(1, Math.ceil(pz.n / 50))
    const nb = Math.ceil(pz.n / bin)
    const binOf = (v: number) => Math.min(nb - 1, Math.floor((v - 1) / bin))
    const bars = Array.from({ length: nb }, (_, i) => ({ count: 0, label: String(i * bin + 1) }))
    for (const v of crowd) bars[binOf(v)].count++
    const c = valueCounts(crowd, pz.n)
    const lu = lowestUnique(c)
    const lc = leastCrowded(c)
    return {
      kind: 'bars',
      bars,
      mine: binOf(pick),
      friends: friends.map(binOf),
      axis: ['1', fmt(pz.n)],
      caption:
        lu !== null
          ? `Lowest unique right now: ${lu}. ${fmt(c[pick])} picked ${pick}.`
          : `No unique numbers yet. Emptiest: ${lc} (${fmt(c[lc])}). ${fmt(c[pick])} picked ${pick}.`,
    }
  },

  describe: (pick) => String(pick),
}
