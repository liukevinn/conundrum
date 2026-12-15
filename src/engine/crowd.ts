/** Seeded synthetic crowd and fake friends. Same seed → same crowd on every reload. */
import { mechanicFor } from './mechanics'
import { rngFor } from './rng'
import type { Pick as PlayerPick, Puzzle } from './types'

export const CROWD_SIZE = 5000
export const MIN_LIVE = 800
export const FRIENDS = ['Ava', 'Ben', 'Chloe', 'Dev', 'Eli'] as const
export type FriendName = (typeof FRIENDS)[number]

export const crowdSeed = (pz: { day: number; index: number }): string => `${pz.day}-${pz.index}`

const cache = new Map<string, PlayerPick[]>()

/** The full 5,000-player synthetic crowd for a puzzle (memoized). */
export function fullCrowd(pz: Puzzle): PlayerPick[] {
  const key = `${pz.mechanic}:${crowdSeed(pz)}`
  let c = cache.get(key)
  if (!c) {
    c = mechanicFor(pz).generateCrowd(pz, rngFor(crowdSeed(pz)), CROWD_SIZE)
    cache.set(key, c)
  }
  return c
}

/** "Locked in so far": ramps with the fraction of the local day elapsed, minimum 800. */
export function liveCrowdSize(now: Date = new Date()): number {
  const start = new Date(now)
  start.setHours(0, 0, 0, 0)
  const frac = (now.getTime() - start.getTime()) / 86_400_000
  return Math.max(MIN_LIVE, Math.min(CROWD_SIZE, Math.round(CROWD_SIZE * frac)))
}

/** The crowd up to `size`, with the player's own pick added. */
export const crowdWith = (pz: Puzzle, pick: PlayerPick, size: number): PlayerPick[] => [
  ...fullCrowd(pz).slice(0, size),
  pick,
]

/** Five fake friends' picks, drawn from the same model with their own seed. */
export const friendPicks = (pz: Puzzle): PlayerPick[] =>
  mechanicFor(pz).generateCrowd(pz, rngFor(`friends-${crowdSeed(pz)}`), FRIENDS.length)
