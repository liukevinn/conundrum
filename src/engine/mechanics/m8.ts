import { dirichlet, gaussian, pickWeighted, roundToSum, shuffle, type Rng } from '../rng'
import type { M8Pick, M8Puzzle, Mechanic } from '../types'
import { fmt, pctStr, rankPercentile } from './common'

export const fieldValues = (pz: M8Puzzle): number[] => pz.fieldValues ?? new Array<number>(pz.fields).fill(1)

/** One matchup: 1 = a wins, 0.5 = tie, 0 = a loses. Fields go to the bigger army (tie = half the field). */
export function matchup(a: readonly number[], b: readonly number[], values: readonly number[]): number {
  let mine = 0
  let total = 0
  for (let i = 0; i < values.length; i++) {
    total += values[i]
    if (a[i] > b[i]) mine += values[i]
    else if (a[i] === b[i]) mine += values[i] / 2
  }
  const half = total / 2
  return mine > half ? 1 : mine === half ? 0.5 : 0
}

const key = (p: readonly number[]) => p.join(',')

/** Win rate of every distinct army against the full crowd (self-matchup excluded). Memoized per crowd array. */
const cache = new WeakMap<readonly M8Pick[], Map<string, number>>()
export function winRates(crowd: readonly M8Pick[], pz: M8Puzzle): Map<string, number> {
  const hit = cache.get(crowd)
  if (hit) return hit
  const values = fieldValues(pz)
  const groups = new Map<string, { army: M8Pick; n: number }>()
  for (const p of crowd) {
    const k = key(p)
    const g = groups.get(k)
    if (g) g.n++
    else groups.set(k, { army: p, n: 1 })
  }
  const list = [...groups.entries()]
  const out = new Map<string, number>()
  const denom = Math.max(1, crowd.length - 1)
  for (const [k, g] of list) {
    let s = 0
    for (const [, h] of list) s += h.n * matchup(g.army, h.army, values)
    out.set(k, (s - 0.5) / denom) // remove the 0.5 tie against itself
  }
  cache.set(crowd, out)
  return out
}

/** Win rate of a pick that is part of `crowd`. */
const rateOf = (pick: M8Pick, crowd: readonly M8Pick[], pz: M8Puzzle): number => {
  const hit = winRates(crowd, pz).get(key(pick))
  if (hit !== undefined) return hit
  const values = fieldValues(pz)
  let s = 0
  for (const q of crowd) s += matchup(pick, q, values)
  return s / Math.max(1, crowd.length)
}

export function randomArmy(rng: Rng, S: number, K: number): number[] {
  const r = rng()
  let army: number[]
  if (r < 0.3) {
    // Even split, remainder scattered.
    army = roundToSum(new Array<number>(K).fill(1).map(() => 1 + rng() * 1e-6), S)
  } else if (r < 0.7) {
    // Concentrate on K−1 fields (or a bare majority on wide boards), sacrifice the rest.
    const focus = K >= 4 && rng() < 0.5 ? Math.floor(K / 2) + 1 : K - 1
    const leftover = [0, 2, 4, 10, 10, 20][pickWeighted(rng, [0.35, 0.08, 0.1, 0.17, 0.15, 0.15])]
    const main = roundToSum(Array.from({ length: focus }, () => Math.max(0.1, 10 + gaussian(rng, 0, 0.6))), S - leftover)
    const rest = roundToSum(Array.from({ length: K - focus }, () => 1), leftover)
    army = [...main, ...rest]
  } else if (r < 0.9) {
    army = roundToSum(dirichlet(rng, K), S)
  } else {
    // One heavy field.
    const heavy = [1, 0.8, 0.7, 0.6][pickWeighted(rng, [0.15, 0.4, 0.25, 0.2])]
    army = roundToSum([heavy, ...new Array<number>(K - 1).fill((1 - heavy) / (K - 1) + 1e-9)], S)
  }
  return shuffle(rng, army)
}

export const M8: Mechanic<M8Puzzle, M8Pick> = {
  id: 'M8',
  name: 'Blotto',
  input: 'blotto',
  trait: 'Strategy',

  generateCrowd: (pz, rng, n) => Array.from({ length: n }, () => randomArmy(rng, pz.soldiers, pz.fields)),

  /** Matchup win rate, 0–1. */
  score: (pick, crowd, pz) => rateOf(pick, crowd, pz),

  percentile(pick, crowd, pz) {
    const rates = winRates(crowd, pz)
    return rankPercentile(
      rateOf(pick, crowd, pz),
      crowd.map((p) => rates.get(key(p)) ?? 0),
    )
  },

  lockInRead(pick, crowd, pz) {
    const r = rateOf(pick, crowd, pz) * 100
    const tail = r >= 60 ? ' A warlord.' : r < 40 ? ' The armies were not impressed.' : ''
    return `You beat **${pctStr(r)}** of armies so far.${tail}`
  },

  chart(pick, crowd, pz, friends) {
    const rates = winRates(crowd, pz)
    const binOf = (x: number) => Math.min(19, Math.floor(x * 20))
    const bars = Array.from({ length: 20 }, (_, i) => ({ count: 0, label: `${i * 5}%` }))
    for (const p of crowd) bars[binOf(rates.get(key(p)) ?? 0)].count++
    let best = ''
    let bestN = 0
    const counts = new Map<string, number>()
    for (const p of crowd) {
      const k = [...p].sort((a, b) => b - a).join('/')
      const n = (counts.get(k) ?? 0) + 1
      counts.set(k, n)
      if (n > bestN) [best, bestN] = [k, n]
    }
    return {
      kind: 'bars',
      bars,
      mine: binOf(rateOf(pick, crowd, pz)),
      friends: friends.map((f) => binOf(rateOf(f, crowd, pz))),
      axis: ['0% wins', '100%'],
      caption: `Bars are armies by win rate. Most common shape: ${best} (${fmt(bestN)}).`,
    }
  },

  describe: (pick) => pick.join('/'),
}
