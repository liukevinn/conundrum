import { motion, useReducedMotion } from 'framer-motion'
import type { BarsChart } from '../engine/types'
import { FRIENDS } from '../engine/crowd'

const H = 150

interface Props {
  chart: BarsChart
  /** 0 hidden · 1 bars growing · 2+ marker dropped */
  phase: number
  /** Total bar-growth time, seconds. */
  growTime?: number
}

export function FriendDot({ name, className = '' }: { name: string; className?: string }) {
  return (
    <div
      title={name}
      className={`w-[14px] h-[14px] bg-mint border-2 border-ink font-pixel text-[7px] leading-none text-ink flex items-center justify-center ${className}`}
    >
      {name[0]}
    </div>
  )
}

/** Pixel bars on a stone panel. Your bar is torch with a ▼ marker; friends get mint dots. */
export function Histogram({ chart, phase, growTime = 1.2 }: Props) {
  const reduce = useReducedMotion()
  const n = chart.bars.length
  const total = chart.bars.reduce((s, b) => s + b.count, 0) || 1
  const max = Math.max(1, ...chart.bars.map((b) => b.count))
  const few = n <= 10
  const step = growTime / n
  const friendsAt = (i: number) => chart.friends.map((b, k) => (b === i ? FRIENDS[k] : null)).filter(Boolean) as string[]

  // Scale bars so every marker stack (▼, friend dots, % label) still fits inside the panel.
  const ROOM = H + 40
  const stackPx = (i: number) => {
    const f = friendsAt(i).length
    const dotRows = few ? Math.ceil(f / 3) : f
    return (i === chart.mine ? 16 : 0) + dotRows * 16 + (few ? 16 : 0) + 4
  }
  let k = (H - 8) / max
  chart.bars.forEach((b, i) => {
    if (b.count > 0) k = Math.min(k, (ROOM - stackPx(i)) / b.count)
  })
  const heightOf = (c: number) => (c === 0 ? 0 : Math.max(4, Math.floor((c * k) / 4) * 4))

  return (
    <div className="pixel-panel px-3 pt-3 pb-2">
      <div className="h-4 font-pixel text-[8px] text-mint flex items-center gap-2">
        {chart.line && phase >= 2 && (
          <>
            <span className="inline-block h-3 border-l-2 border-dashed border-mint" />
            {chart.line.label}
          </>
        )}
      </div>
      <div className="relative" style={{ height: ROOM + 4 }}>
        {/* bars */}
        <div className={`absolute inset-x-0 bottom-0 flex items-end ${few ? 'gap-2' : 'gap-[2px]'}`} style={{ height: H }}>
          {chart.bars.map((b, i) => {
            const mine = i === chart.mine
            const h = heightOf(b.count)
            const fr = friendsAt(i)
            return (
              <div key={i} className="relative flex-1 h-full flex flex-col justify-end items-center">
                {/* markers stack above the bar */}
                <div className="absolute flex flex-col-reverse items-center gap-[2px]" style={{ bottom: h + 4 }}>
                  {phase >= 2 && mine && (
                    <motion.div
                      initial={reduce ? { opacity: 0 } : { y: -90, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={reduce ? { duration: 0.2 } : { type: 'spring', stiffness: 520, damping: 13 }}
                      className="font-pixel text-torch text-sm leading-none drop-shadow-[2px_2px_0_var(--color-ink)]"
                    >
                      ▼
                    </motion.div>
                  )}
                  {phase >= 2 && fr.length > 0 && (
                    <div className={few ? 'flex flex-wrap-reverse justify-center gap-[2px] max-w-[50px]' : 'flex flex-col-reverse items-center gap-[2px]'}>
                    {fr.map((name, j) => (
                      <motion.div
                        key={name}
                        initial={reduce ? { opacity: 0 } : { y: -40, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: reduce ? 0 : 0.25 + 0.08 * j, type: 'spring', stiffness: 400, damping: 14 }}
                      >
                        <FriendDot name={name} />
                      </motion.div>
                    ))}
                    </div>
                  )}
                  {few && phase >= 1 && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: reduce ? 0 : (i + 1) * step }}
                      className={`font-pixel text-[9px] mb-1 ${mine ? 'text-torch' : 'text-parchment/70'}`}
                    >
                      {Math.round((100 * b.count) / total)}%
                    </motion.div>
                  )}
                </div>
                {phase >= 1 && (
                  <motion.div
                    initial={reduce ? { opacity: 0 } : { scaleY: 0 }}
                    animate={reduce ? { opacity: 1 } : { scaleY: 1 }}
                    transition={reduce ? { duration: 0.3 } : { delay: i * step, duration: Math.max(0.12, step * 2), ease: [0.2, 1.4, 0.4, 1] }}
                    style={{ height: h, originY: 1 }}
                    className={`w-full ${mine ? 'bg-torch' : 'bg-brick'} ${mine && phase >= 2 ? 'shadow-[0_0_12px_rgb(245_197_66/0.6)]' : ''}`}
                  />
                )}
              </div>
            )
          })}
        </div>
        {/* target line */}
        {chart.line && phase >= 2 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: reduce ? 0 : 0.4 }}
            className="absolute bottom-0 border-l-2 border-dashed border-mint"
            style={{ left: `${Math.min(100, (chart.line.at / n) * 100)}%`, height: H + 12 }}
          >

          </motion.div>
        )}
      </div>
      {/* axis */}
      <div className="border-t-4 border-brick mt-0" />
      {few ? (
        <div className="flex gap-2 mt-1">
          {chart.bars.map((b, i) => (
            <div key={i} className={`flex-1 min-w-0 text-center leading-tight ${i === chart.mine ? 'text-torch' : 'text-parchment/80'}`}>
              {b.emoji ? <div className="text-xl">{b.emoji}</div> : <div className="font-pixel text-[10px] mt-1">{b.label}</div>}
              {b.emoji && <div className="text-[11px] truncate">{b.label}</div>}
            </div>
          ))}
        </div>
      ) : (
        chart.axis && (
          <div className="flex justify-between font-pixel text-[8px] text-parchment/60 mt-2">
            <span>{chart.axis[0]}</span>
            <span>{chart.axis[1]}</span>
          </div>
        )
      )}
    </div>
  )
}
