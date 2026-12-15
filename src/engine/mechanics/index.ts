import type { Mechanic, MechanicId, Pick, Puzzle } from '../types'
import { M6, M16 } from './choice'
import { M1 } from './m1'
import { M3 } from './m3'
import { M5 } from './m5'
import { M7 } from './m7'
import { M8 } from './m8'
import { M9 } from './m9'
import { M18 } from './m18'

export { M1, M3, M5, M6, M7, M8, M9, M16, M18 }

/** Type-erased mechanic, for code that handles any puzzle generically. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyMechanic = Mechanic<any, any>

export const MECHANICS: Record<MechanicId, AnyMechanic> = { M1, M3, M5, M6, M7, M8, M9, M16, M18 }

export const mechanicFor = (pz: Puzzle): Mechanic<Puzzle, Pick> => MECHANICS[pz.mechanic] as Mechanic<Puzzle, Pick>

export const isBuilt = (id: string): id is MechanicId => id in MECHANICS
