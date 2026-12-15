/** M6 Rarest Pick and M16 Meet Me: one option grid, opposite goals. */
import { pickNoisy, type Rng } from '../rng'
import type { BarsChart, ChoicePick, ChoicePuzzle, Mechanic } from '../types'
import { countBy, pctStr, rankPercentile } from './common'

export const optionShares = (crowd: readonly number[], k: number): number[] => {
  const c = countBy(crowd, (x) => x, k)
  return c.map((x) => (crowd.length ? (100 * x) / crowd.length : 0))
}

const generateCrowd = (pz: ChoicePuzzle, rng: Rng, n: number): number[] =>
  Array.from({ length: n }, () => pickNoisy(rng, pz.crowdWeights))

const chart = (pick: number, crowd: readonly number[], pz: ChoicePuzzle, friends: readonly number[]): BarsChart => {
  const c = countBy(crowd, (x) => x, pz.options.length)
  return {
    kind: 'bars',
    bars: pz.options.map((o, i) => ({ count: c[i], label: o.label, emoji: o.emoji })),
    mine: pick,
    friends: [...friends],
  }
}

const describe = (pick: number, pz: ChoicePuzzle) =>
  `${pz.options[pick].emoji ?? ''} ${pz.options[pick].label}`.trim()

export const M6: Mechanic<ChoicePuzzle, ChoicePick> = {
  id: 'M6',
  name: 'Rarest Pick',
  input: 'tiles',
  trait: 'Contrarian',
  generateCrowd,
  score: (pick, crowd, pz) => 100 - optionShares(crowd, pz.options.length)[pick],
  percentile(pick, crowd, pz) {
    const s = optionShares(crowd, pz.options.length)
    return rankPercentile(-s[pick], crowd.map((x) => -s[x]))
  },
  lockInRead(pick, crowd, pz) {
    const s = optionShares(crowd, pz.options.length)
    const rarest = s.indexOf(Math.min(...s))
    const tail = rarest === pick ? ' The rarest of them all.' : ''
    return `**${pctStr(s[pick])}** picked the same as you.${tail}`
  },
  chart,
  describe,
}

export const M16: Mechanic<ChoicePuzzle, ChoicePick> = {
  id: 'M16',
  name: 'Meet Me',
  input: 'tiles',
  trait: 'Conformity',
  generateCrowd,
  score: (pick, crowd, pz) => optionShares(crowd, pz.options.length)[pick],
  percentile(pick, crowd, pz) {
    const s = optionShares(crowd, pz.options.length)
    return rankPercentile(s[pick], crowd.map((x) => s[x]))
  },
  lockInRead(pick, crowd, pz) {
    const s = optionShares(crowd, pz.options.length)
    return `**${pctStr(s[pick])}** are meeting you at ${describe(pick, pz)}.`
  },
  chart,
  describe,
}
