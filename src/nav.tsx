import { createContext, useContext } from 'react'

export type Route =
  | { name: 'home' }
  | { name: 'puzzle'; day: number; index: number }
  | { name: 'reveal'; day: number; index: number; fresh: boolean }
  | { name: 'summary'; day: number }
  | { name: 'profile' }
  | { name: 'friends' }

export const NavCtx = createContext<(r: Route) => void>(() => {})
export const useNav = () => useContext(NavCtx)
