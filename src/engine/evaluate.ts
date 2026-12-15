/** One-call evaluation of a lock-in: everything the reveal screen needs. */
import { FRIENDS, crowdWith, friendPicks } from './crowd'
import { mechanicFor } from './mechanics'
import { outwittedCount } from './mechanics/common'
import type { Chart, Pick, Puzzle } from './types'

export interface FriendResult {
  name: string
  pick: Pick
  describe: string
  percentile: number
}

export interface Evaluation {
  raw: number
  percentile: number
  outwitted: number
  /** Crowd size including the player. */
  crowdSize: number
  read: string
  chart: Chart
  friends: FriendResult[]
}

export function evaluate(pz: Puzzle, pick: Pick, liveSize: number): Evaluation {
  const m = mechanicFor(pz)
  const crowd = crowdWith(pz, pick, liveSize)
  const fp = friendPicks(pz)
  const percentile = m.percentile(pick, crowd, pz)
  return {
    raw: m.score(pick, crowd, pz),
    percentile,
    outwitted: outwittedCount(percentile, crowd.length),
    crowdSize: crowd.length,
    read: m.lockInRead(pick, crowd, pz),
    chart: m.chart(pick, crowd, pz, fp),
    friends: fp.map((p, i) => ({
      name: FRIENDS[i],
      pick: p,
      describe: m.describe(p, pz),
      // A friend is scored as if they were the one added to this crowd.
      percentile: m.percentile(p, [...crowd.slice(0, -1), p], pz),
    })),
  }
}
