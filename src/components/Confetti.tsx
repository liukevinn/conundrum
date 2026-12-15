import { motion, useReducedMotion } from 'framer-motion'
import { useMemo } from 'react'
import { rngFor } from '../engine/rng'

const COLORS = ['#F5C542', '#3EE6C8', '#FF5C8A']

/** Square pixel confetti in torch, mint and rose. Disabled under reduced motion. */
export function Confetti({ count = 70 }: { count?: number }) {
  const reduce = useReducedMotion()
  const bits = useMemo(() => {
    const rand = rngFor(`confetti-${count}`)
    return Array.from({ length: count }, (_, i) => {
        const angle = -Math.PI / 2 + (rand() - 0.5) * 2.2
        const speed = 220 + rand() * 260
        const vx = Math.cos(angle) * speed
        const vy = Math.sin(angle) * speed
        return {
          i,
          size: rand() < 0.3 ? 10 : 6,
          color: COLORS[i % COLORS.length],
          x: [0, vx * 0.5, vx * 0.8, vx],
          y: [0, vy * 0.5, vy * 0.45 + 160, vy * 0.2 + 520],
          rotate: [0, 90 * Math.round(rand() * 4)],
          delay: rand() * 0.15,
        }
      })
  }, [count])
  if (reduce) return null
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden>
      <div className="absolute left-1/2 top-[45%]">
        {bits.map((b) => (
          <motion.div
            key={b.i}
            className="absolute"
            style={{ width: b.size, height: b.size, background: b.color, boxShadow: '2px 2px 0 #0B0818' }}
            initial={{ x: 0, y: 0, opacity: 1 }}
            animate={{ x: b.x, y: b.y, rotate: b.rotate, opacity: [1, 1, 1, 0] }}
            transition={{ duration: 1.8, delay: b.delay, ease: 'easeOut', times: [0, 0.3, 0.6, 1] }}
          />
        ))}
      </div>
    </div>
  )
}
