import { motion, useAnimationControls, useReducedMotion } from 'framer-motion'
import { createContext, useCallback, useContext, type ReactNode } from 'react'

const ShakeCtx = createContext<() => void>(() => {})

/** Wraps the app column. `useShake()()` gives a 120ms screen shake (skipped under reduced motion). */
export function ShakeProvider({ children }: { children: ReactNode }) {
  const controls = useAnimationControls()
  const reduce = useReducedMotion()
  const shake = useCallback(() => {
    if (reduce) return
    void controls.start({ x: [0, -7, 6, -5, 3, 0], y: [0, 3, -2, 2, 0, 0], transition: { duration: 0.12 } })
  }, [controls, reduce])
  return (
    <ShakeCtx.Provider value={shake}>
      <motion.div animate={controls} className="min-h-full">
        {children}
      </motion.div>
    </ShakeCtx.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useShake = () => useContext(ShakeCtx)
