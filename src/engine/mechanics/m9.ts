import { pickNoisy, type Rng } from '../rng'
import type { M9Pick, M9Puzzle, Mechanic } from '../types'
import { countBy, pctStr, rankPercentile } from './common'

export const THROWS = [
  { label: 'Rock', emoji: '🪨' },
  { label: 'Paper', emoji: '📄' },
  { label: 'Scissors', emoji: '✂️' },
] as const

/** Which throw each throw beats: Rock→Scissors, Paper→Rock, Scissors→Paper. */
export const BEATS: readonly [M9Pick, M9Pick, M9Pick] = [2, 0, 1]

const shares = (crowd: readonly number[]) => {
  const c = countBy(crowd, (x) => x, 3)
  return c.map((x) => (crowd.length ? x / crowd.length : 0))
}

/** Expected payout of a throw against the crowd mix: your value × share you beat. */
export const expectedPayout = (pick: M9Pick, mix: number[], pz: M9Puzzle): number =>
  pz.payouts[pick] * mix[BEATS[pick]]

export const M9: Mechanic<M9Puzzle, M9Pick> = {
  id: 'M9',
  name: 'RPS+',
  input: 'rps',
  trait: 'Strategy',

  generateCrowd: (pz, rng: Rng, n) => Array.from({ length: n }, () => pickNoisy(rng, pz.crowdWeights) as M9Pick),

  score: (pick, crowd, pz) => expectedPayout(pick, shares(crowd), pz),

  percentile(pick, crowd, pz) {
    const mix = shares(crowd)
    const ev = [0, 1, 2].map((t) => expectedPayout(t as M9Pick, mix, pz))
    return rankPercentile(ev[pick], crowd.map((t) => ev[t]))
  },

  lockInRead(pick, crowd, pz) {
    const mix = shares(crowd)
    const top = mix.indexOf(Math.max(...mix))
    const ev = expectedPayout(pick, mix, pz)
    return `The crowd is **${pctStr(mix[top] * 100)} ${THROWS[top].label}**. Your ${THROWS[pick].label} earns ${ev.toFixed(2)} a throw.`
  },

  chart(pick, crowd, pz, friends) {
    const c = countBy(crowd, (x) => x, 3)
    const mix = shares(crowd)
    const ev = [0, 1, 2].map((t) => expectedPayout(t as M9Pick, mix, pz))
    const best = ev.indexOf(Math.max(...ev))
    return {
      kind: 'bars',
      bars: THROWS.map((t, i) => ({ count: c[i], label: `${t.label} ×${pz.payouts[i]}`, emoji: t.emoji })),
      mine: pick,
      friends: [...friends],
      caption: `Best throw vs this crowd: ${THROWS[best].label} (${ev[best].toFixed(2)} a throw).`,
    }
  },

  describe: (pick) => `${THROWS[pick].emoji} ${THROWS[pick].label}`,
}
