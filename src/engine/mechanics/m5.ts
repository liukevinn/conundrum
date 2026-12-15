import { clamp, gaussian, pickNoisy, type Rng } from '../rng'
import type { M5Pick, M5Puzzle, Mechanic } from '../types'
import { pctStr, rankPercentile } from './common'

/** % of the crowd on side A. */
export const shareA = (crowd: readonly M5Pick[]): number =>
  crowd.length ? (100 * crowd.filter((p) => p.side === 0).length) / crowd.length : 50

const sidePct = (side: 0 | 1, a: number) => (side === 0 ? a : 100 - a)

/** (50 − your side's %), higher is better. Prediction error breaks ties. */
const goodness = (p: M5Pick, a: number) => (50 - sidePct(p.side, a)) * 1000 - Math.abs(p.predict - a)

export const M5: Mechanic<M5Puzzle, M5Pick> = {
  id: 'M5',
  name: 'The Bar',
  input: 'bar',
  trait: 'Contrarian',

  generateCrowd(pz, rng: Rng, n) {
    const [wa, wb] = pz.crowdWeights
    const trueA = (100 * wa) / (wa + wb)
    const out: M5Pick[] = []
    for (let i = 0; i < n; i++) {
      const side = pickNoisy(rng, pz.crowdWeights) as 0 | 1
      // Predictions drift toward 50, and lean toward the predictor's own side (false consensus).
      const mu = trueA + 0.35 * (50 - trueA) + (side === 0 ? 5 : -5)
      out.push({ side, predict: Math.round(clamp(gaussian(rng, mu, 15), 0, 100)) })
    }
    return out
  },

  score: (pick, crowd) => 50 - sidePct(pick.side, shareA(crowd)),

  percentile(pick, crowd) {
    const a = shareA(crowd)
    return rankPercentile(
      goodness(pick, a),
      crowd.map((p) => goodness(p, a)),
    )
  },

  lockInRead(pick, crowd, pz) {
    const mine = sidePct(pick.side, shareA(crowd))
    const verdict = mine < 50 ? 'The smaller side. Smart.' : mine > 50 ? 'The bigger side. Crowded in here.' : 'Dead even.'
    return `You're on the **${pz.options[pick.side].label}** side, currently ${pctStr(mine)}. ${verdict}`
  },

  chart(pick, crowd, pz, friends) {
    const a = shareA(crowd)
    const nA = crowd.filter((p) => p.side === 0).length
    return {
      kind: 'bars',
      bars: pz.options.map((o, i) => ({ count: i === 0 ? nA : crowd.length - nA, label: o.label, emoji: o.emoji })),
      mine: pick.side,
      friends: friends.map((f) => f.side),
      caption: `You predicted ${pctStr(pick.predict)} ${pz.options[0].label}. Actual: ${pctStr(a)}.`,
    }
  },

  describe: (pick, pz) => `${pz.options[pick.side].emoji ?? ''} ${pz.options[pick.side].label}`.trim(),
}
