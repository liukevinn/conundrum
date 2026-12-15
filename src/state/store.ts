/** Tiny localStorage-backed store. Reads and writes are wrapped in try/catch. */
import { useSyncExternalStore } from 'react'
import { setMuted as setSfxMuted } from '../audio/sfx'
import { TOTAL_DAYS } from '../data/puzzles'
import type { MechanicId, Pick, Role, Trait } from '../engine/types'

export interface StoredResult {
  day: number
  index: number
  mechanic: MechanicId
  role: Role
  trait: Trait
  pick: Pick
  percentile: number
  outwitted: number
  crowdSize: number
  lockedAt: number
}

export interface State {
  v: 1
  /** Local date (YYYY-MM-DD) of the player's Day 1. */
  startDate: string
  /** Dev-menu day override. */
  dayOverride: number | null
  muted: boolean
  results: Record<string, StoredResult>
}

const KEY = 'conundrum:v1'

export const localDate = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

const fresh = (): State => ({ v: 1, startDate: localDate(), dayOverride: null, muted: false, results: {} })

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const s = JSON.parse(raw) as State
      if (s && s.v === 1 && s.results) return s
    }
  } catch {
    /* corrupted or unavailable storage: start fresh */
  }
  return fresh()
}

let state: State = load()
setSfxMuted(state.muted)
const listeners = new Set<() => void>()

function set(next: State) {
  state = next
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* storage full or blocked: keep in memory */
  }
  listeners.forEach((l) => l())
}

export const getState = () => state

export const useStore = <T,>(select: (s: State) => T): T =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => select(state),
  )

export const resultKey = (day: number, index: number) => `${day}-${index}`

export const actions = {
  saveResult(r: StoredResult) {
    set({ ...state, results: { ...state.results, [resultKey(r.day, r.index)]: r } })
  },
  setMuted(muted: boolean) {
    setSfxMuted(muted)
    set({ ...state, muted })
  },
  setDay(day: number | null) {
    set({ ...state, dayOverride: day === null ? null : Math.max(1, Math.min(TOTAL_DAYS, day)) })
  },
  reset() {
    set({ ...fresh(), muted: state.muted })
  },
}

/** Calendar day number since Day 1 (1-based), clamped to the schedule. */
export function realDay(s: State, now = new Date()): number {
  const [y, m, d] = s.startDate.split('-').map(Number)
  const start = new Date(y, m - 1, d)
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const n = Math.round((today.getTime() - start.getTime()) / 86_400_000) + 1
  return Math.max(1, Math.min(TOTAL_DAYS, n))
}

export const currentDay = (s: State, now = new Date()) => s.dayOverride ?? realDay(s, now)
