import { describe, expect, it } from 'vitest'
import { playablePuzzles } from '../../data/puzzles'
import { CROWD_SIZE, crowdWith, friendPicks, fullCrowd, liveCrowdSize } from '../crowd'
import { evaluate } from '../evaluate'
import { mechanicFor } from '../mechanics'
import { cellWeights } from '../mechanics/m7'
import { dirichlet, mulberry32, roundToSum, rngFor } from '../rng'
import type { M18Pick, M5Pick, M7Pick, M7Puzzle, Puzzle } from '../types'

const inScope: Puzzle[] = [1, 2, 3, 5].flatMap(playablePuzzles)

describe('rng', () => {
  it('is deterministic per seed', () => {
    const a = mulberry32(42)
    const b = mulberry32(42)
    const xs = Array.from({ length: 5 }, a)
    expect(Array.from({ length: 5 }, b)).toEqual(xs)
    expect(rngFor('1-0')()).toBe(rngFor('1-0')())
    expect(rngFor('1-0')()).not.toBe(rngFor('1-1')())
  })
  it('roundToSum keeps the exact total', () => {
    const r = mulberry32(7)
    for (let i = 0; i < 200; i++) {
      const xs = roundToSum(dirichlet(r, 3), 100)
      expect(xs.reduce((s, x) => s + x, 0)).toBe(100)
      xs.forEach((x) => expect(Number.isInteger(x) && x >= 0).toBe(true))
    }
  })
})

describe('synthetic crowd', () => {
  it('covers Days 1–3 and Day 5 playable puzzles', () => {
    expect(inScope.map((p) => p.mechanic)).toEqual(['M1', 'M16', 'M9', 'M3', 'M18', 'M5', 'M8', 'M16', 'M6', 'M7', 'M9'])
  })

  it.each(inScope.map((p) => [`day ${p.day} #${p.index} ${p.mechanic}`, p] as const))('%s is deterministic per seed', (_, pz) => {
    const gen = () => mechanicFor(pz).generateCrowd(pz, rngFor(`${pz.day}-${pz.index}`), CROWD_SIZE)
    const a = gen()
    expect(a).toHaveLength(CROWD_SIZE)
    expect(gen()).toEqual(a)
    expect(fullCrowd(pz)).toEqual(a)
    expect(friendPicks(pz)).toEqual(friendPicks(pz))
    expect(friendPicks(pz)).toHaveLength(5)
  })

  it('different seeds give different crowds', () => {
    const pz = inScope[0]
    const a = mechanicFor(pz).generateCrowd(pz, rngFor('1-0'), 200)
    const b = mechanicFor(pz).generateCrowd(pz, rngFor('2-0'), 200)
    expect(a).not.toEqual(b)
  })

  it('M1 crowd is in range and has a realistic shape', () => {
    const c = fullCrowd(inScope[0]) as number[]
    c.forEach((x) => expect(Number.isInteger(x) && x >= 0 && x <= 100).toBe(true))
    const mean = c.reduce((s, x) => s + x, 0) / c.length
    expect(mean).toBeGreaterThan(20)
    expect(mean).toBeLessThan(45)
    expect(c.filter((x) => x === 100).length / c.length).toBeGreaterThan(0.04)
  })

  it('M3 crowd is in 1–N, rarely 1–2, with clever spikes', () => {
    const c = fullCrowd(inScope[3]) as number[]
    c.forEach((x) => expect(Number.isInteger(x) && x >= 1 && x <= 100).toBe(true))
    const count = (v: number) => c.filter((x) => x === v).length
    expect(count(1) + count(2)).toBeLessThan(count(7))
    expect(count(69)).toBeGreaterThan(count(68) * 3)
  })

  it('M5 / M18 predictions are 0–100 and drift toward 50', () => {
    const room = fullCrowd(inScope[4]) as M18Pick[]
    const yes = room.filter((p) => p.yes).length / room.length
    expect(yes).toBeGreaterThan(0.32)
    expect(yes).toBeLessThan(0.4)
    const avgPredict = room.reduce((s, p) => s + p.predict, 0) / room.length
    expect(avgPredict).toBeGreaterThan(36)
    expect(avgPredict).toBeLessThan(50)
    ;(fullCrowd(inScope[5]) as M5Pick[]).forEach((p) => expect(p.predict >= 0 && p.predict <= 100).toBe(true))
  })

  it('M8 armies are integers summing to S', () => {
    const c = fullCrowd(inScope[6]) as number[][]
    for (const a of c) {
      expect(a).toHaveLength(3)
      expect(a.reduce((s, x) => s + x, 0)).toBe(100)
      a.forEach((x) => expect(Number.isInteger(x) && x >= 0).toBe(true))
    }
  })

  it('M7 hiders favor the interior over corners and the exact center', () => {
    const pz = inScope[9] as M7Puzzle
    const { hide } = cellWeights(pz)
    const at = (r: number, c: number) => hide[r * 8 + c]
    const interior = [at(2, 2), at(2, 5), at(5, 2), at(5, 5), at(1, 3), at(6, 4)]
    const corners = [at(0, 0), at(0, 7), at(7, 0), at(7, 7)]
    const center = [at(3, 3), at(3, 4), at(4, 3), at(4, 4)]
    const avg = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length
    expect(avg(interior)).toBeGreaterThan(avg(corners) * 2)
    expect(avg(interior)).toBeGreaterThan(avg(center) * 1.5)
    ;(fullCrowd(pz) as M7Pick[]).forEach((p) => expect(p.hide >= 0 && p.hide < 64 && p.seek >= 0 && p.seek < 64).toBe(true))
  })

  it('live crowd ramps with the time of day, minimum 800', () => {
    expect(liveCrowdSize(new Date(2026, 0, 1, 0, 5))).toBe(800)
    expect(liveCrowdSize(new Date(2026, 0, 1, 12, 0))).toBe(2500)
    expect(liveCrowdSize(new Date(2026, 0, 1, 23, 59, 59))).toBe(5000)
  })

  it('adds the player to the crowd', () => {
    const c = crowdWith(inScope[0], 22, 1000)
    expect(c).toHaveLength(1001)
    expect(c[1000]).toBe(22)
  })
})

describe('evaluate', () => {
  it('produces a full reveal for every in-scope puzzle on the full crowd, quickly', () => {
    const picks: Record<string, unknown> = {
      M1: 22, M3: 31, M5: { side: 1, predict: 50 }, M6: 0, M16: 0, M9: 1,
      M18: { yes: false, predict: 35 }, M8: [45, 45, 10], M7: { hide: 18, seek: 27 },
    }
    for (const pz of inScope) {
      const t = performance.now()
      const ev = evaluate(pz, picks[pz.mechanic] as never, CROWD_SIZE)
      expect(performance.now() - t).toBeLessThan(3000)
      expect(ev.crowdSize).toBe(CROWD_SIZE + 1)
      expect(ev.percentile).toBeGreaterThanOrEqual(0)
      expect(ev.percentile).toBeLessThanOrEqual(100)
      expect(ev.outwitted).toBeLessThanOrEqual(CROWD_SIZE)
      expect(ev.read.length).toBeGreaterThan(10)
      expect(ev.friends.map((f) => f.name)).toEqual(['Ava', 'Ben', 'Chloe', 'Dev', 'Eli'])
    }
  })
})
