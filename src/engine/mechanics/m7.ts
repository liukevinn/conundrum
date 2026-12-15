import { gaussian, pickWeighted, rngFor } from '../rng'
import type { M7Pick, M7Puzzle, Mechanic } from '../types'
import { countBy, fmt, plural, rankPercentile } from './common'

/** Hide and seek weights per cell, fixed per puzzle (not per sample stream). */
export function cellWeights(pz: M7Puzzle): { hide: number[]; seek: number[] } {
  const G = pz.grid
  const rng = rngFor(`m7-cells-${pz.day}-${pz.index}`)
  const mid = G % 2 === 0 ? [G / 2 - 1, G / 2] : [(G - 1) / 2]
  const hide: number[] = []
  for (let r = 0; r < G; r++)
    for (let c = 0; c < G; c++) {
      const edge = r === 0 || c === 0 || r === G - 1 || c === G - 1
      const corner = (r === 0 || r === G - 1) && (c === 0 || c === G - 1)
      const center = mid.includes(r) && mid.includes(c)
      let w = edge ? 1 : 2.2
      if (corner) w = 0.35
      if (center) w = 0.6
      hide.push(w * Math.exp(gaussian(rng, 0, 0.4)))
    }
  const avg = hide.reduce((a, b) => a + b, 0) / hide.length
  const seek = hide.map((w) => 0.7 * w + 0.3 * avg * rng() * 2)
  return { hide, seek }
}

const counts = (crowd: readonly M7Pick[], G: number) => ({
  hiders: countBy(crowd, (p) => p.hide, G * G),
  seekers: countBy(crowd, (p) => p.seek, G * G),
})

function parts(pick: M7Pick, crowd: readonly M7Pick[], pz: M7Puzzle) {
  const { hiders, seekers } = counts(crowd, pz.grid)
  const hidePct = rankPercentile(-seekers[pick.hide], crowd.map((p) => -seekers[p.hide]))
  const seekPct = rankPercentile(hiders[pick.seek], crowd.map((p) => hiders[p.seek]))
  return { hiders, seekers, hidePct, seekPct }
}

export const M7: Mechanic<M7Puzzle, M7Pick> = {
  id: 'M7',
  name: 'Hide & Seek',
  input: 'hideseek',
  trait: 'Strategy',

  generateCrowd(pz, rng, n) {
    const { hide, seek } = cellWeights(pz)
    return Array.from({ length: n }, () => ({ hide: pickWeighted(rng, hide), seek: pickWeighted(rng, seek) }))
  },

  /** Mean of the hide percentile (fewest seekers on your square) and seek percentile (most hiders on yours). */
  score(pick, crowd, pz) {
    const { hidePct, seekPct } = parts(pick, crowd, pz)
    return (hidePct + seekPct) / 2
  },

  percentile(pick, crowd, pz) {
    const { hidePct, seekPct } = parts(pick, crowd, pz)
    return (hidePct + seekPct) / 2
  },

  lockInRead(pick, crowd, pz) {
    const { hiders, seekers } = parts(pick, crowd, pz)
    return `**${plural(seekers[pick.hide], 'seeker')}** searched your hiding spot. Your flashlight found **${plural(hiders[pick.seek], 'hider')}**.`
  },

  chart(pick, crowd, pz) {
    const { hiders, seekers } = counts(crowd, pz.grid)
    const hottest = hiders.indexOf(Math.max(...hiders))
    const coord = (i: number) => `${String.fromCharCode(65 + (i % pz.grid))}${Math.floor(i / pz.grid) + 1}`
    return {
      kind: 'heatmap',
      grid: pz.grid,
      hide: hiders,
      seek: seekers,
      myHide: pick.hide,
      mySeek: pick.seek,
      caption: `Most popular hiding spot: ${coord(hottest)} (${fmt(hiders[hottest])} hiders).`,
    }
  },

  describe: (pick, pz) => {
    const coord = (i: number) => `${String.fromCharCode(65 + (i % pz.grid))}${Math.floor(i / pz.grid) + 1}`
    return `🙈 ${coord(pick.hide)} · 🔦 ${coord(pick.seek)}`
  },
}
