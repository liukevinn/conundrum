import { clamp, gaussian, randInt, type Rng } from '../rng'
import type { M1Pick, M1Puzzle, Mechanic } from '../types'
import { mean, rankPercentile } from './common'

/** Level k of iterated reasoning: L0 = 50, Lk = a·L(k−1) + b. */
export function levels(a: number, b: number, count = 7): number[] {
  const out = [50]
  for (let k = 1; k < count; k++) out.push(a * out[k - 1] + b)
  return out
}

export const equilibrium = (a: number, b: number): number => clamp(b / (1 - a), 0, 100)

export const target = (crowd: readonly number[], pz: M1Puzzle): number => clamp(pz.a * mean(crowd) + pz.b, 0, 100)

const BIN = 4
const binOf = (x: number) => Math.min(24, Math.floor(x / BIN))

export const M1: Mechanic<M1Puzzle, M1Pick> = {
  id: 'M1',
  name: 'Fraction of Average',
  input: 'slider',
  trait: 'Depth',

  generateCrowd(pz, rng: Rng, n) {
    const L = levels(pz.a, pz.b, 4)
    const eq = Math.round(equilibrium(pz.a, pz.b))
    const out: number[] = []
    for (let i = 0; i < n; i++) {
      const r = rng()
      let x: number
      if (r < 0.2) x = randInt(rng, 0, 100)
      else if (r < 0.45) x = gaussian(rng, L[1], 4)
      else if (r < 0.7) x = gaussian(rng, L[2], 4)
      else if (r < 0.85) x = gaussian(rng, L[3], 4)
      else if (r < 0.95) x = eq
      else x = 100
      out.push(Math.round(clamp(x, 0, 100)))
    }
    return out
  },

  score: (pick, crowd, pz) => Math.abs(pick - target(crowd, pz)),

  percentile(pick, crowd, pz) {
    const T = target(crowd, pz)
    return rankPercentile(-Math.abs(pick - T), crowd.map((x) => -Math.abs(x - T)))
  },

  lockInRead(pick, _crowd, pz) {
    const ceiling = clamp(pz.a * 100 + pz.b, 0, 100)
    const eq = equilibrium(pz.a, pz.b)
    if (pick > ceiling + 0.5)
      return `Nothing above **${Math.floor(ceiling)}** can ever win. Picking ${pick} isn't a guess, it's a protest.`
    if (Math.abs(pick - eq) <= 0.5)
      return `Picking ${pick} is the textbook answer: **infinitely deep**. The crowd is not a textbook.`
    const L = levels(pz.a, pz.b)
    let k = 0
    for (let i = 1; i < L.length; i++) if (Math.abs(pick - L[i]) < Math.abs(pick - L[k])) k = i
    if (k === 0) return `Picking ${pick} means you think **0 levels deep**. Most mortals start at 50.`
    return `Picking ${pick} means you think **${k} level${k === 1 ? '' : 's'} deep**.`
  },

  chart(pick, crowd, pz, friends) {
    const bars = Array.from({ length: 25 }, (_, i) => ({ count: 0, label: String(i * BIN) }))
    for (const x of crowd) bars[binOf(x)].count++
    const T = target(crowd, pz)
    return {
      kind: 'bars',
      bars,
      mine: binOf(pick),
      friends: friends.map(binOf),
      line: { at: T / BIN, label: `TARGET ${T.toFixed(1)}` },
      axis: ['0', '100'],
      caption: `Average ${mean(crowd).toFixed(1)} → target ${T.toFixed(1)}. You were ${Math.abs(pick - T).toFixed(1)} off.`,
    }
  },

  describe: (pick) => String(pick),
}
