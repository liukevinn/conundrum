/** Fake-friend standings for a day: each friend scored against the same crowd you faced. */
import { playablePuzzles } from '../data/puzzles'
import { FRIENDS, friendPicks, fullCrowd } from '../engine/crowd'
import { mechanicFor } from '../engine/mechanics'
import { dailyScore } from '../engine/score'
import type { Puzzle } from '../engine/types'
import { crowdSizeFor } from './progress'
import { resultKey, type State } from './store'

export interface Standing {
  name: string
  you: boolean
  score: number
  /** Per playable puzzle: description of the pick (null = hidden until you play it), and percentile. */
  picks: { pz: Puzzle; describe: string | null; percentile: number | null }[]
}

const cache = new Map<string, { describe: string; percentile: number }[]>()

function friendResults(pz: Puzzle, size: number) {
  const key = `${pz.day}-${pz.index}-${size}`
  let hit = cache.get(key)
  if (!hit) {
    const m = mechanicFor(pz)
    const base = fullCrowd(pz).slice(0, size)
    hit = friendPicks(pz).map((p) => ({ describe: m.describe(p, pz), percentile: m.percentile(p, [...base, p], pz) }))
    cache.set(key, hit)
  }
  return hit
}

/** Ranked standings. Scores only count puzzles you've played, so the comparison is fair. */
export function standings(s: State, day: number): Standing[] {
  const pzs = playablePuzzles(day)
  const played = pzs.filter((p) => s.results[resultKey(day, p.index)])
  const rows: Standing[] = []

  rows.push({
    name: 'You',
    you: true,
    score: dailyScore(played.map((p) => ({ role: p.role, percentile: s.results[resultKey(day, p.index)].percentile }))),
    picks: pzs.map((pz) => {
      const r = s.results[resultKey(day, pz.index)]
      return { pz, describe: r ? mechanicFor(pz).describe(r.pick, pz) : null, percentile: r ? r.percentile : null }
    }),
  })

  const perPz = pzs.map((pz) => {
    const r = s.results[resultKey(day, pz.index)]
    return friendResults(pz, r ? r.crowdSize - 1 : crowdSizeFor(s, day))
  })

  FRIENDS.forEach((name, f) => {
    const picks = pzs.map((pz, i) => {
      const open = !!s.results[resultKey(day, pz.index)]
      return { pz, describe: open ? perPz[i][f].describe : null, percentile: open ? perPz[i][f].percentile : null }
    })
    rows.push({
      name,
      you: false,
      score: dailyScore(pzs.flatMap((pz, i) => (s.results[resultKey(day, pz.index)] ? [{ role: pz.role, percentile: perPz[i][f].percentile }] : []))),
      picks,
    })
  })

  return rows.sort((a, b) => b.score - a.score || (a.you ? -1 : b.you ? 1 : 0))
}
