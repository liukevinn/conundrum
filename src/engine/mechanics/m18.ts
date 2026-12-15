import { clamp, gaussian, type Rng } from '../rng'
import type { M18Pick, M18Puzzle, Mechanic } from '../types'
import { pctStr, rankPercentile } from './common'

export const yesShare = (crowd: readonly M18Pick[]): number =>
  crowd.length ? (100 * crowd.filter((p) => p.yes).length) / crowd.length : 50

const BIN = 5
const binOf = (x: number) => Math.min(20, Math.floor(x / BIN))

export const M18: Mechanic<M18Puzzle, M18Pick> = {
  id: 'M18',
  name: 'Read the Room',
  input: 'room',
  trait: 'Conformity',

  generateCrowd(pz, rng: Rng, n) {
    const truth = pz.crowdYes * 100
    const out: M18Pick[] = []
    for (let i = 0; i < n; i++) {
      const yes = rng() < pz.crowdYes
      // Bias drifts toward 50, plus a small false-consensus lean toward one's own answer.
      const mu = truth + 0.35 * (50 - truth) + (yes ? 5 : -5)
      out.push({ yes, predict: Math.round(clamp(gaussian(rng, mu, 15), 0, 100)) })
    }
    return out
  },

  /** |prediction − actual|, lower is better. */
  score: (pick, crowd) => Math.abs(pick.predict - yesShare(crowd)),

  percentile(pick, crowd) {
    const y = yesShare(crowd)
    return rankPercentile(-Math.abs(pick.predict - y), crowd.map((p) => -Math.abs(p.predict - y)))
  },

  lockInRead(pick, crowd) {
    const y = yesShare(crowd)
    const off = Math.abs(pick.predict - y)
    const tail = off < 3 ? ' You can read a room.' : off > 20 ? ' Which room were you reading?' : ''
    return `So far **${pctStr(y)} said yes**. You were ${Math.round(off)} points off.${tail}`
  },

  chart(pick, crowd, _pz, friends) {
    const bars = Array.from({ length: 21 }, (_, i) => ({ count: 0, label: `${i * BIN}%` }))
    for (const p of crowd) bars[binOf(p.predict)].count++
    const y = yesShare(crowd)
    return {
      kind: 'bars',
      bars,
      mine: binOf(pick.predict),
      friends: friends.map((f) => binOf(f.predict)),
      line: { at: y / BIN, label: `ACTUAL ${pctStr(y)} YES` },
      axis: ['0%', '100%'],
      caption: `Bars are everyone's guesses. You said ${pick.yes ? 'yes' : 'no'} and guessed ${pctStr(pick.predict)}.`,
    }
  },

  describe: (pick) => `${pick.yes ? 'Yes' : 'No'} · ${pick.predict}%`,
}
