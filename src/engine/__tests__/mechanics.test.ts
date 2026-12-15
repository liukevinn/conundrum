import { describe, expect, it } from 'vitest'
import { M1, M3, M5, M6, M7, M8, M9, M16, M18 } from '../mechanics'
import { rankPercentile } from '../mechanics/common'
import { levels } from '../mechanics/m1'
import { matchup, winRates } from '../mechanics/m8'
import type { ChoicePuzzle, M18Pick, M18Puzzle, M1Puzzle, M3Puzzle, M5Pick, M5Puzzle, M7Pick, M7Puzzle, M8Puzzle, M9Pick, M9Puzzle } from '../types'

const base = { day: 99, index: 0 as const, role: 'headline' as const, title: 't', prompt: 'p' }

describe('rankPercentile', () => {
  it('midrank: strictly worse others plus half the ties; ties share', () => {
    expect(rankPercentile(5, [5, 1, 2, 5, 9])).toBe(62.5)
    expect(rankPercentile(9, [5, 1, 2, 5, 9])).toBe(100)
    expect(rankPercentile(1, [5, 1, 2, 5, 9])).toBe(0)
    expect(rankPercentile(3, [3])).toBe(100)
  })
})

describe('M1 Fraction of Average', () => {
  const pz: M1Puzzle = { ...base, mechanic: 'M1', a: 2 / 3, b: 0 }
  const crowd = [10, 20, 30, 40, 50] // mean 30 → target 20

  it('scores distance to the target', () => {
    expect(M1.score(20, crowd, pz)).toBeCloseTo(0)
    expect(M1.score(50, crowd, pz)).toBeCloseTo(30)
  })
  it('clamps the target to 0–100', () => {
    const plus: M1Puzzle = { ...pz, b: 90 }
    expect(M1.score(100, [100, 100], plus)).toBeCloseTo(0)
  })
  it('percentile: closest wins, ties share', () => {
    expect(M1.percentile(20, crowd, pz)).toBe(100)
    expect(M1.percentile(10, crowd, pz)).toBe(62.5)
    expect(M1.percentile(30, crowd, pz)).toBe(M1.percentile(10, crowd, pz))
    expect(M1.percentile(50, crowd, pz)).toBe(0)
  })
  it('lock-in read names the thinking level', () => {
    expect(levels(2 / 3, 0, 3).map(Math.round)).toEqual([50, 33, 22])
    expect(M1.lockInRead(22, crowd, pz)).toContain('2 levels deep')
    expect(M1.lockInRead(33, crowd, pz)).toContain('1 level deep')
    expect(M1.lockInRead(50, crowd, pz)).toContain('0 levels deep')
    expect(M1.lockInRead(0, crowd, pz)).toContain('infinitely deep')
    expect(M1.lockInRead(80, crowd, pz)).toContain('Nothing above **66**')
  })
  it('chart marks the pick bin and target line', () => {
    const c = M1.chart(22, crowd, pz, [0, 100])
    expect(c.kind).toBe('bars')
    if (c.kind !== 'bars') return
    expect(c.bars.reduce((s, b) => s + b.count, 0)).toBe(5)
    expect(c.mine).toBe(5)
    expect(c.friends).toEqual([0, 24])
    expect(c.line?.at).toBeCloseTo(5)
  })
})

describe('M3 Lowest Unique', () => {
  const pz: M3Puzzle = { ...base, mechanic: 'M3', n: 10 }
  const crowd = [1, 1, 2, 3, 3, 3, 4]

  it('ranks unique ascending, then shared by crowd size', () => {
    expect(M3.score(2, crowd, pz)).toBeLessThan(M3.score(4, crowd, pz))
    expect(M3.score(4, crowd, pz)).toBeLessThan(M3.score(1, crowd, pz))
    expect(M3.score(1, crowd, pz)).toBeLessThan(M3.score(3, crowd, pz))
  })
  it('percentile with ties', () => {
    expect(M3.percentile(2, crowd, pz)).toBe(100)
    expect(M3.percentile(4, crowd, pz)).toBeCloseTo(83.33, 1)
    expect(M3.percentile(1, crowd, pz)).toBeCloseTo(58.33, 1)
    expect(M3.percentile(3, crowd, pz)).toBeCloseTo(16.67, 1)
  })
  it('among shared picks, a smaller crowd beats a lower value', () => {
    const c = [5, 5, 9, 9, 9]
    expect(M3.percentile(5, c, pz)).toBeGreaterThan(M3.percentile(9, c, pz))
  })
  it('lock-in read reports unique / shared', () => {
    expect(M3.lockInRead(2, crowd, pz)).toContain('lowest unique')
    expect(M3.lockInRead(4, crowd, pz)).toContain('2 is lower')
    expect(M3.lockInRead(3, crowd, pz)).toContain('shared with 2 others')
    expect(M3.lockInRead(1, crowd, pz)).toContain('shared with 1 other**')
  })
})

describe('M5 The Bar', () => {
  const pz: M5Puzzle = { ...base, mechanic: 'M5', options: [{ label: 'Beach' }, { label: 'Mountains' }], crowdWeights: [1, 1] }
  const A = (predict: number): M5Pick => ({ side: 0, predict })
  const B = (predict: number): M5Pick => ({ side: 1, predict })
  const crowd = [A(50), A(50), A(50), B(60), B(50)] // 60% A

  it('scores 50 − your side %', () => {
    expect(M5.score(B(60), crowd, pz)).toBeCloseTo(10)
    expect(M5.score(A(50), crowd, pz)).toBeCloseTo(-10)
  })
  it('minority wins; prediction error breaks ties; equal picks share', () => {
    expect(M5.percentile(B(60), crowd, pz)).toBe(100)
    expect(M5.percentile(B(50), crowd, pz)).toBe(75)
    expect(M5.percentile(A(50), crowd, pz)).toBe(25)
  })
  it('lock-in read', () => {
    expect(M5.lockInRead(B(60), crowd, pz)).toContain('**Mountains** side, currently 40%')
    expect(M5.lockInRead(A(50), crowd, pz)).toContain('bigger side')
  })
})

describe('M6 Rarest Pick / M16 Meet Me', () => {
  const pz: ChoicePuzzle = { ...base, mechanic: 'M6', options: [{ label: 'a' }, { label: 'b' }, { label: 'c' }], crowdWeights: [1, 1, 1] }
  const crowd = [0, 0, 0, 1, 1, 2]

  it('M6 scores 100 − share; rarer is better; ties share', () => {
    expect(M6.score(2, crowd, pz)).toBeCloseTo(83.33, 1)
    expect(M6.percentile(2, crowd, pz)).toBe(100)
    expect(M6.percentile(1, crowd, pz)).toBe(70)
    expect(M6.percentile(0, crowd, pz)).toBe(20)
    expect(M6.lockInRead(2, crowd, pz)).toContain('**17%** picked the same')
    expect(M6.lockInRead(2, crowd, pz)).toContain('rarest')
  })
  it('M16 scores share; more popular is better', () => {
    const pz16 = { ...pz, mechanic: 'M16' as const }
    expect(M16.score(0, crowd, pz16)).toBeCloseTo(50)
    expect(M16.percentile(0, crowd, pz16)).toBe(80)
    expect(M16.percentile(1, crowd, pz16)).toBe(30)
    expect(M16.percentile(2, crowd, pz16)).toBe(0)
    expect(M16.lockInRead(0, crowd, pz16)).toContain('**50%** are meeting you')
  })
})

describe('M9 RPS+', () => {
  const pz: M9Puzzle = { ...base, mechanic: 'M9', payouts: [3, 2, 1], crowdWeights: [1, 1, 1] }
  const crowd: M9Pick[] = [0, 0, 0, 1, 2] // 60% R, 20% P, 20% S

  it('expected payout = throw value × share it beats', () => {
    expect(M9.score(0, crowd, pz)).toBeCloseTo(0.6)
    expect(M9.score(1, crowd, pz)).toBeCloseTo(1.2)
    expect(M9.score(2, crowd, pz)).toBeCloseTo(0.2)
  })
  it('percentile with ties', () => {
    expect(M9.percentile(1, crowd, pz)).toBe(100)
    expect(M9.percentile(0, crowd, pz)).toBe(50)
    expect(M9.percentile(2, crowd, pz)).toBe(0)
  })
  it('lock-in read', () => {
    expect(M9.lockInRead(1, crowd, pz)).toContain('**60% Rock**')
    expect(M9.lockInRead(1, crowd, pz)).toContain('1.20')
  })
})

describe('M18 Read the Room', () => {
  const pz: M18Puzzle = { ...base, mechanic: 'M18', question: 'q', crowdYes: 0.5 }
  const P = (yes: boolean, predict: number): M18Pick => ({ yes, predict })
  const crowd = [P(true, 50), P(true, 40), P(false, 60), P(false, 30), P(true, 60)] // 60% yes

  it('scores prediction error', () => {
    expect(M18.score(P(false, 60), crowd, pz)).toBeCloseTo(0)
    expect(M18.score(P(false, 30), crowd, pz)).toBeCloseTo(30)
  })
  it('percentile ignores the answer; ties share', () => {
    expect(M18.percentile(P(false, 60), crowd, pz)).toBe(87.5)
    expect(M18.percentile(P(true, 60), crowd, pz)).toBe(87.5)
    expect(M18.percentile(P(false, 30), crowd, pz)).toBe(0)
  })
  it('lock-in read', () => {
    expect(M18.lockInRead(P(true, 50), crowd, pz)).toContain('**60% said yes**')
    expect(M18.lockInRead(P(true, 50), crowd, pz)).toContain('10 points off')
  })
})

describe('M8 Blotto', () => {
  const pz: M8Puzzle = { ...base, mechanic: 'M8', soldiers: 100, fields: 3 }
  const A = [34, 33, 33]
  const B = [50, 50, 0]
  const C = [0, 50, 50]
  const D = [40, 40, 20]
  const crowd = [A, B, C, D]

  it('matchup: more fields wins, field ties are halves', () => {
    expect(matchup(B, A, [1, 1, 1])).toBe(1)
    expect(matchup(A, B, [1, 1, 1])).toBe(0)
    expect(matchup(B, C, [1, 1, 1])).toBe(0.5)
    expect(matchup([0, 0, 100], [50, 50, 0], [1, 1, 3])).toBe(1)
  })
  it('scores win rate against every other army', () => {
    expect(M8.score(A, crowd, pz)).toBeCloseTo(0)
    expect(M8.score(B, crowd, pz)).toBeCloseTo(2.5 / 3)
    expect(M8.score(D, crowd, pz)).toBeCloseTo(1 / 3)
  })
  it('duplicate armies are handled', () => {
    expect(winRates([B, B, A], pz).get('50,50,0')).toBeCloseTo(0.75)
  })
  it('percentile with ties', () => {
    expect(M8.percentile(B, crowd, pz)).toBeCloseTo(83.33, 1)
    expect(M8.percentile(C, crowd, pz)).toBe(M8.percentile(B, crowd, pz))
    expect(M8.percentile(A, crowd, pz)).toBe(0)
  })
  it('lock-in read', () => {
    expect(M8.lockInRead(B, crowd, pz)).toContain('**83%** of armies')
  })
})

describe('M7 Hide & Seek', () => {
  const pz: M7Puzzle = { ...base, mechanic: 'M7', grid: 2 }
  const H = (hide: number, seek: number): M7Pick => ({ hide, seek })
  const crowd = [H(0, 1), H(0, 0), H(1, 0), H(2, 3)]

  it('final = mean of hide and seek percentiles', () => {
    expect(M7.percentile(H(2, 3), crowd, pz)).toBe(50)
    expect(M7.percentile(H(0, 0), crowd, pz)).toBeCloseTo((16.67 + 83.33) / 2, 1)
    expect(M7.score(H(2, 3), crowd, pz)).toBe(50)
  })
  it('lock-in read', () => {
    expect(M7.lockInRead(H(0, 0), crowd, pz)).toBe('**2 seekers** searched your hiding spot. Your flashlight found **2 hiders**.')
    expect(M7.lockInRead(H(2, 3), crowd, pz)).toContain('**0 seekers**')
  })
  it('heatmap counts', () => {
    const c = M7.chart(H(2, 3), crowd, pz, [])
    expect(c.kind === 'heatmap' && c.hide).toEqual([2, 1, 1, 0])
  })
})
