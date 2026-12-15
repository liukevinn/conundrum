import { describe, expect, it } from 'vitest'
import { archetype, dailyScore, rating, shareCard, square, streak, tierFor, topPercent, traitScores } from '../score'

describe('daily score', () => {
  it('weights the headline 50% and quicks 25% each', () => {
    expect(dailyScore([{ role: 'headline', percentile: 80 }, { role: 'quick', percentile: 40 }, { role: 'quick', percentile: 60 }])).toBe(65)
  })
  it('renormalizes when a day has unbuilt puzzles', () => {
    expect(dailyScore([{ role: 'headline', percentile: 80 }, { role: 'quick', percentile: 40 }])).toBeCloseTo(66.67, 1)
    expect(dailyScore([])).toBe(0)
  })
})

describe('rating and tiers', () => {
  it('is a 7-day EMA seeded by the first day', () => {
    expect(rating([])).toBe(0)
    expect(rating([50])).toBe(50)
    expect(rating([50, 90])).toBeCloseTo(60)
  })
  it('maps to tiers', () => {
    expect(tierFor(39.9)).toBe('Pawn')
    expect(tierFor(40)).toBe('Trickster')
    expect(tierFor(55)).toBe('Schemer')
    expect(tierFor(70)).toBe('Mastermind')
    expect(tierFor(85)).toBe('Enigma')
  })
})

describe('traits and archetype', () => {
  it('averages percentiles per trait; untested traits are null', () => {
    const t = traitScores([
      { trait: 'Depth', percentile: 80 },
      { trait: 'Depth', percentile: 60 },
      { trait: 'Strategy', percentile: 90 },
    ])
    expect(t.Depth).toBe(70)
    expect(t.Strategy).toBe(90)
    expect(t.Greed).toBeNull()
    expect(archetype(t)).toBe('The General')
    expect(archetype(traitScores([]))).toBeNull()
  })
})

describe('streak', () => {
  it('counts consecutive days ending today or yesterday', () => {
    expect(streak([1, 2, 3], 3)).toBe(3)
    expect(streak([1, 2, 3], 4)).toBe(3)
    expect(streak([1, 3], 3)).toBe(1)
    expect(streak([1, 2], 5)).toBe(0)
    expect(streak([], 1)).toBe(0)
  })
})

describe('share card', () => {
  it('uses thirds for squares', () => {
    expect(square(67)).toBe('🟩')
    expect(square(66)).toBe('🟨')
    expect(square(34)).toBe('🟨')
    expect(square(33)).toBe('🟥')
  })
  it('is spoiler-free and matches the format', () => {
    expect(topPercent(87)).toBe(13)
    expect(topPercent(100)).toBe(1)
    expect(shareCard({ day: 1, percentiles: [90, 50, 10], score: 87, outwitted: 4351, streak: 3 })).toBe(
      'CONUNDRUM #1 🧩\n🟩🟨🟥  Top 13%\nOutwitted 4,351 minds\n🔥 3-day streak',
    )
  })
})
