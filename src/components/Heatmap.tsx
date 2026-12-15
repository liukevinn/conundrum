import { motion, useReducedMotion } from 'framer-motion'
import { useState } from 'react'
import type { HeatmapChart } from '../engine/types'

/** stone (cold) → torch (hot). */
function heat(t: number): string {
  const a = [0x23, 0x1c, 0x45]
  const mid = [0xb0, 0x3a, 0x6e]
  const b = [0xf5, 0xc5, 0x42]
  const lerp = (x: number[], y: number[], u: number) => x.map((v, i) => Math.round(v + (y[i] - v) * u))
  const c = t < 0.5 ? lerp(a, mid, t * 2) : lerp(mid, b, (t - 0.5) * 2)
  return `rgb(${c.join(',')})`
}

/** Grid heatmap of hiders or seekers, with 🙈 and 🔦 markers. */
export function Heatmap({ chart, phase }: { chart: HeatmapChart; phase: number }) {
  const reduce = useReducedMotion()
  const [view, setView] = useState<'hide' | 'seek'>('hide')
  const data = view === 'hide' ? chart.hide : chart.seek
  const max = Math.max(1, ...data)
  const G = chart.grid
  return (
    <div className="pixel-panel p-3">
      <div className="flex gap-2 mb-3" onClick={(e) => e.stopPropagation()}>
        {(['hide', 'seek'] as const).map((v) => (
          <button
            key={v}
            onClick={() => setView(v)}
            className={`flex-1 font-pixel text-[9px] py-2 border-4 ${view === v ? 'border-torch text-torch bg-night' : 'border-brick text-parchment/60'}`}
          >
            {v === 'hide' ? '🙈 HIDERS' : '🔦 SEEKERS'}
          </button>
        ))}
      </div>
      <div className="grid gap-[3px] aspect-square" style={{ gridTemplateColumns: `repeat(${G}, 1fr)` }}>
        {data.map((c, i) => {
          const r = Math.floor(i / G)
          const col = i % G
          return (
            <motion.div
              key={`${view}-${i}`}
              initial={reduce ? { opacity: 0 } : { scale: 0 }}
              animate={phase >= 1 ? (reduce ? { opacity: 1 } : { scale: 1 }) : undefined}
              transition={{ delay: reduce ? 0 : ((r + col) / (2 * G)) * 1.2, duration: 0.18 }}
              className="relative flex items-center justify-center text-[22px] leading-none"
              style={{ background: heat(c / max) }}
              title={`${c}`}
            >
              {phase >= 2 && i === chart.myHide && (
                <motion.span initial={reduce ? {} : { y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 12 }}>
                  🙈
                </motion.span>
              )}
              {phase >= 2 && i === chart.mySeek && (
                <motion.span
                  className={i === chart.myHide ? 'absolute -bottom-1 -right-1 text-[11px]' : ''}
                  initial={reduce ? {} : { y: -30, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.15, type: 'spring', stiffness: 500, damping: 12 }}
                >
                  🔦
                </motion.span>
              )}
            </motion.div>
          )
        })}
      </div>
      <div className="flex justify-between items-center mt-2 font-pixel text-[8px] text-parchment/60">
        <span>COLD</span>
        <div className="flex-1 mx-2 h-2" style={{ background: `linear-gradient(90deg, ${heat(0)}, ${heat(0.5)}, ${heat(1)})` }} />
        <span>HOT</span>
      </div>
    </div>
  )
}
