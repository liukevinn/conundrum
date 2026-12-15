/** Derived progress: day completion, scores, rating, streak, traits. */
import { playablePuzzles } from '../data/puzzles'
import { CROWD_SIZE, liveCrowdSize } from '../engine/crowd'
import { evaluate } from '../engine/evaluate'
import { mechanicFor } from '../engine/mechanics'
import { outwittedCount } from '../engine/mechanics/common'
import { archetype, dailyScore, rating, ratingHistory, streak, tierFor, traitScores } from '../engine/score'
import type { Pick, Puzzle } from '../engine/types'
import { actions, currentDay, resultKey, type State, type StoredResult } from './store'

export const dayResults = (s: State, day: number): StoredResult[] =>
  playablePuzzles(day)
    .map((p) => s.results[resultKey(day, p.index)])
    .filter(Boolean)

/** A day is complete when every playable puzzle on it is locked in. */
export const isDayComplete = (s: State, day: number): boolean => {
  const ps = playablePuzzles(day)
  return ps.length > 0 && ps.every((p) => s.results[resultKey(day, p.index)])
}

export const completedDays = (s: State): number[] => {
  const days = new Set(Object.values(s.results).map((r) => r.day))
  return [...days].filter((d) => isDayComplete(s, d)).sort((a, b) => a - b)
}

export interface DaySummary {
  day: number
  score: number
  percentiles: number[]
  outwitted: number
  crowdSize: number
}

export function daySummary(s: State, day: number): DaySummary | null {
  if (!isDayComplete(s, day)) return null
  const rs = dayResults(s, day).sort((a, b) => a.index - b.index)
  const score = dailyScore(rs)
  const crowdSize = Math.max(...rs.map((r) => r.crowdSize))
  return { day, score, percentiles: rs.map((r) => r.percentile), outwitted: outwittedCount(score, crowdSize), crowdSize }
}

export function profile(s: State) {
  const days = completedDays(s)
  const scores = days.map((d) => daySummary(s, d)!.score)
  const r = rating(scores)
  const traits = traitScores(Object.values(s.results))
  return {
    days,
    scores,
    rating: r,
    history: ratingHistory(scores),
    tier: tierFor(r),
    streak: streak(days, currentDay(s)),
    traits,
    archetype: archetype(traits),
    played: Object.keys(s.results).length,
  }
}

/** Past days are final (full crowd). Today is live and ramps with the clock. */
export const crowdSizeFor = (s: State, day: number, now = new Date()) =>
  day < currentDay(s, now) ? CROWD_SIZE : liveCrowdSize(now)

export function lockIn(s: State, pz: Puzzle, pick: Pick): StoredResult {
  const size = crowdSizeFor(s, pz.day)
  const ev = evaluate(pz, pick, size)
  const r: StoredResult = {
    day: pz.day,
    index: pz.index,
    mechanic: pz.mechanic,
    role: pz.role,
    trait: mechanicFor(pz).trait,
    pick,
    percentile: ev.percentile,
    outwitted: ev.outwitted,
    crowdSize: ev.crowdSize,
    lockedAt: Date.now(),
  }
  actions.saveResult(r)
  return r
}
