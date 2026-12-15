import type { Rng } from './rng'

export const TRAITS = ['Depth', 'Contrarian', 'Strategy', 'Greed', 'Trust', 'Risk', 'Conformity'] as const
export type Trait = (typeof TRAITS)[number]

/** Mechanics with a working engine in this MVP. */
export type MechanicId = 'M1' | 'M3' | 'M5' | 'M6' | 'M7' | 'M8' | 'M9' | 'M16' | 'M18'

export type Role = 'headline' | 'quick'

export interface Option {
  label: string
  /** Big glyph shown on the tile. Falls back to the label in pixel font. */
  emoji?: string
}

interface PuzzleBase {
  day: number
  index: 0 | 1 | 2
  role: Role
  title: string
  /** Rule text, as Nix poses it. */
  prompt: string
  /** Optional teasing aside from Nix before the input. */
  tease?: string
}

export interface M1Puzzle extends PuzzleBase {
  mechanic: 'M1'
  a: number
  b: number
}
export interface M3Puzzle extends PuzzleBase {
  mechanic: 'M3'
  n: number
}
export interface M5Puzzle extends PuzzleBase {
  mechanic: 'M5'
  options: [Option, Option]
  /** Relative popularity of [A, B]. */
  crowdWeights: [number, number]
}
export interface ChoicePuzzle extends PuzzleBase {
  mechanic: 'M6' | 'M16'
  options: Option[]
  crowdWeights: number[]
}
export interface M9Puzzle extends PuzzleBase {
  mechanic: 'M9'
  /** Always [Rock, Paper, Scissors]. */
  payouts: [number, number, number]
  crowdWeights: [number, number, number]
}
export interface M18Puzzle extends PuzzleBase {
  mechanic: 'M18'
  question: string
  /** True share (0–1) who answer yes. */
  crowdYes: number
}
export interface M8Puzzle extends PuzzleBase {
  mechanic: 'M8'
  soldiers: number
  fields: number
  /** Optional per-field point values (weighted Blotto). Defaults to all 1s. */
  fieldValues?: number[]
}
export interface M7Puzzle extends PuzzleBase {
  mechanic: 'M7'
  grid: number
}

export type Puzzle = M1Puzzle | M3Puzzle | M5Puzzle | ChoicePuzzle | M9Puzzle | M18Puzzle | M8Puzzle | M7Puzzle

/** A scheduled puzzle whose mechanic is not built yet ("coming soon"). */
export interface StubPuzzle {
  day: number
  index: 0 | 1 | 2
  role: Role
  mechanic: string
  title: string
  prompt: string
  stub: true
}

export type AnyPuzzle = Puzzle | StubPuzzle
export const isPlayable = (p: AnyPuzzle): p is Puzzle => !('stub' in p)

// ---- Picks ---------------------------------------------------------------
export type M1Pick = number
export type M3Pick = number
export interface M5Pick {
  side: 0 | 1
  predict: number
}
export type ChoicePick = number
export type M9Pick = 0 | 1 | 2
export interface M18Pick {
  yes: boolean
  predict: number
}
export type M8Pick = number[]
export interface M7Pick {
  hide: number
  seek: number
}

export type Pick = M1Pick | M5Pick | M18Pick | M8Pick | M7Pick

// ---- Charts (pure data the UI renders) ------------------------------------
export interface Bar {
  count: number
  label?: string
  emoji?: string
}

export interface BarsChart {
  kind: 'bars'
  bars: Bar[]
  /** Bar index holding the player's pick. */
  mine: number
  /** Bar index per friend (same order as the friends list). */
  friends: number[]
  /** Optional vertical line, in bar units (0 = left edge of bar 0). */
  line?: { at: number; label: string }
  /** Axis end labels. */
  axis?: [string, string]
  caption?: string
}

export interface HeatmapChart {
  kind: 'heatmap'
  grid: number
  hide: number[]
  seek: number[]
  myHide: number
  mySeek: number
  caption?: string
}

export type Chart = BarsChart | HeatmapChart

export type InputKind = 'slider' | 'numpad' | 'bar' | 'tiles' | 'rps' | 'room' | 'blotto' | 'hideseek'

export interface Mechanic<Pz extends Puzzle, P> {
  id: MechanicId
  name: string
  input: InputKind
  trait: Trait
  generateCrowd(pz: Pz, rng: Rng, n: number): P[]
  /** Raw score in the mechanic's own units (see docs/PUZZLES.md). */
  score(pick: P, crowd: readonly P[], pz: Pz): number
  /** 0–100, higher is better, ties share. `crowd` already includes the pick. */
  percentile(pick: P, crowd: readonly P[], pz: Pz): number
  lockInRead(pick: P, crowd: readonly P[], pz: Pz): string
  chart(pick: P, crowd: readonly P[], pz: Pz, friends: readonly P[]): Chart
  /** Short human description of a pick ("22", "🍎 Apple", "45/45/10"). */
  describe(pick: P, pz: Pz): string
}
