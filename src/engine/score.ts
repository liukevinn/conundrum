/** Daily score, rating, tiers, traits, archetype, streak and share card. Pure functions. */
import { fmt } from './mechanics/common'
import { TRAITS, type Role, type Trait } from './types'

export const ROLE_WEIGHT: Record<Role, number> = { headline: 0.5, quick: 0.25 }

/**
 * Daily score = headline × 0.5 + each quick × 0.25.
 * If a day has unbuilt ("coming soon") puzzles, the played weights are renormalized.
 */
export function dailyScore(entries: readonly { role: Role; percentile: number }[]): number {
  let w = 0
  let s = 0
  for (const e of entries) {
    w += ROLE_WEIGHT[e.role]
    s += ROLE_WEIGHT[e.role] * e.percentile
  }
  return w ? s / w : 0
}

/** 7-day exponential moving average (α = 2 / (7 + 1)), seeded with the first score. */
export const EMA_ALPHA = 2 / (7 + 1)
export function rating(dailyScores: readonly number[]): number {
  if (!dailyScores.length) return 0
  let r = dailyScores[0]
  for (let i = 1; i < dailyScores.length; i++) r = EMA_ALPHA * dailyScores[i] + (1 - EMA_ALPHA) * r
  return r
}

/** Rating after each day, for the sparkline. */
export function ratingHistory(dailyScores: readonly number[]): number[] {
  return dailyScores.map((_, i) => rating(dailyScores.slice(0, i + 1)))
}

export const TIERS = ['Pawn', 'Trickster', 'Schemer', 'Mastermind', 'Enigma'] as const
export type Tier = (typeof TIERS)[number]

export function tierFor(r: number): Tier {
  if (r >= 85) return 'Enigma'
  if (r >= 70) return 'Mastermind'
  if (r >= 55) return 'Schemer'
  if (r >= 40) return 'Trickster'
  return 'Pawn'
}

export type TraitScores = Record<Trait, number | null>

/** Average percentile on puzzles tagged with each trait; null when untested. */
export function traitScores(results: readonly { trait: Trait; percentile: number }[]): TraitScores {
  const out = {} as TraitScores
  for (const t of TRAITS) {
    const ps = results.filter((r) => r.trait === t).map((r) => r.percentile)
    out[t] = ps.length ? ps.reduce((a, b) => a + b, 0) / ps.length : null
  }
  return out
}

export const ARCHETYPES: Record<Trait, string> = {
  Depth: 'The Oracle',
  Contrarian: 'The Rebel',
  Strategy: 'The General',
  Greed: 'The Shark',
  Trust: 'The Saint',
  Risk: 'The Daredevil',
  Conformity: 'The Mind Reader',
}

export function topTrait(traits: TraitScores): Trait | null {
  let best: Trait | null = null
  for (const t of TRAITS) {
    const v = traits[t]
    if (v !== null && (best === null || v > (traits[best] as number))) best = t
  }
  return best
}

export const archetype = (traits: TraitScores): string | null => {
  const t = topTrait(traits)
  return t ? ARCHETYPES[t] : null
}

/** Consecutive completed days ending today (or yesterday, if today isn't done yet). */
export function streak(completedDays: readonly number[], today: number): number {
  const done = new Set(completedDays)
  let d = done.has(today) ? today : today - 1
  let n = 0
  while (done.has(d)) {
    n++
    d--
  }
  return n
}

/** 🟩 top third, 🟨 middle, 🟥 bottom. */
export function square(percentile: number): string {
  if (percentile >= 200 / 3) return '🟩'
  if (percentile >= 100 / 3) return '🟨'
  return '🟥'
}

/** "Top 13%": the share of players at or above your daily score. Never below 1%. */
export const topPercent = (score: number): number => Math.max(1, Math.min(100, Math.round(100 - score)))

/** Spoiler-free share text. Never includes picks or the histogram. */
export function shareCard(opts: { day: number; percentiles: readonly number[]; score: number; outwitted: number; streak: number }): string {
  const lines = [
    `CONUNDRUM #${opts.day} 🧩`,
    `${opts.percentiles.map(square).join('')}  Top ${topPercent(opts.score)}%`,
    `Outwitted ${fmt(opts.outwitted)} minds`,
  ]
  if (opts.streak > 0) lines.push(`🔥 ${opts.streak}-day streak`)
  return lines.join('\n')
}
