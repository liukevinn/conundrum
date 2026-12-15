/** Seeded randomness. Everything in the synthetic world flows through here so it is reproducible. */

export type Rng = () => number

/** FNV-1a string hash → 32-bit unsigned seed. */
export function hashSeed(s: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

/** mulberry32: tiny, fast, good-enough PRNG. Returns floats in [0, 1). */
export function mulberry32(seed: number): Rng {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const rngFor = (key: string): Rng => mulberry32(hashSeed(key))

export function gaussian(rng: Rng, mean = 0, sd = 1): number {
  let u = 0
  while (u === 0) u = rng()
  const v = rng()
  return mean + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

export function exponential(rng: Rng, mean: number): number {
  let u = 0
  while (u === 0) u = rng()
  return -Math.log(u) * mean
}

export const randInt = (rng: Rng, lo: number, hi: number): number => lo + Math.floor(rng() * (hi - lo + 1))

export const clamp = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x))

export function pickWeighted(rng: Rng, weights: readonly number[]): number {
  let total = 0
  for (const w of weights) total += Math.max(0, w)
  let r = rng() * total
  for (let i = 0; i < weights.length; i++) {
    r -= Math.max(0, weights[i])
    if (r < 0) return i
  }
  return weights.length - 1
}

/** Weighted pick where each player perturbs the weights a little (log-normal jitter). */
export function pickNoisy(rng: Rng, weights: readonly number[], sd = 0.25): number {
  return pickWeighted(
    rng,
    weights.map((w) => w * Math.exp(gaussian(rng, 0, sd))),
  )
}

export function shuffle<T>(rng: Rng, arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

/** Flat Dirichlet(1,…,1) sample: normalized exponentials. */
export function dirichlet(rng: Rng, k: number): number[] {
  const xs = Array.from({ length: k }, () => exponential(rng, 1))
  const s = xs.reduce((a, b) => a + b, 0)
  return xs.map((x) => x / s)
}

/** Round non-negative reals to integers that sum exactly to `total` (largest remainder). */
export function roundToSum(xs: number[], total: number): number[] {
  const s = xs.reduce((a, b) => a + b, 0) || 1
  const scaled = xs.map((x) => (Math.max(0, x) / s) * total)
  const floors = scaled.map(Math.floor)
  let left = total - floors.reduce((a, b) => a + b, 0)
  const order = scaled.map((x, i) => [x - Math.floor(x), i] as const).sort((a, b) => b[0] - a[0])
  for (let k = 0; left > 0; k = (k + 1) % order.length, left--) floors[order[k][1]]++
  return floors
}
