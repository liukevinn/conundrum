import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import { sfx } from '../audio/sfx'
import { Confetti } from '../components/Confetti'
import { DialogueBox } from '../components/DialogueBox'
import { Heatmap } from '../components/Heatmap'
import { FriendDot, Histogram } from '../components/Histogram'
import { PixelButton } from '../components/PixelButton'
import { playablePuzzles } from '../data/puzzles'
import { evaluate } from '../engine/evaluate'
import { fmt } from '../engine/mechanics/common'
import { square } from '../engine/score'
import type { Puzzle } from '../engine/types'
import { useNav } from '../nav'
import { resultKey, useStore } from '../state/store'

const TOP_LINES = [
  'You outwitted {n} minds. Nix is… mildly impressed.',
  "Fine. You win this one. Don't get used to it.",
  'Top tenth. The Labyrinth remembers your name.',
]
const BOTTOM_LINES = [
  'The crowd saw you coming from a mile away.',
  'Bold. Wrong, but bold.',
  'Nix has met pigeons with deeper strategies.',
]

/** Phases: 0 start · 1 bars · 2 marker · 3 count-up · 4 dialogue · 5 verdict · 6 done */
export function Reveal({ pz, fresh }: { pz: Puzzle; fresh: boolean }) {
  const go = useNav()
  const reduce = useReducedMotion()
  const results = useStore((s) => s.results)
  const r = results[resultKey(pz.day, pz.index)]
  const ev = useMemo(() => evaluate(pz, r.pick, r.crowdSize - 1), [pz, r])

  const [phase, setPhase] = useState(fresh ? 0 : 6)
  const [count, setCount] = useState(fresh ? 0 : ev.percentile)
  const timers = useRef<number[]>([])
  const later = (ms: number, f: () => void) => timers.current.push(window.setTimeout(f, ms))

  const pct = ev.percentile
  const tier = pct >= 90 ? 'top' : pct < 25 ? 'bottom' : 'mid'
  const seed = pz.day * 3 + pz.index
  const verdictLine = tier === 'top' ? TOP_LINES[seed % TOP_LINES.length].replace('{n}', fmt(ev.outwitted)) : tier === 'bottom' ? BOTTOM_LINES[seed % BOTTOM_LINES.length] : null
  const mood = phase >= 5 ? (tier === 'top' ? 'happy' : tier === 'bottom' ? 'sad' : 'smug') : 'smug'

  // Timeline: bars → marker → count-up. Dialogue and verdict chain off callbacks.
  useEffect(() => {
    if (!fresh) return
    const n = ev.chart.kind === 'bars' ? ev.chart.bars.length : ev.chart.grid
    const grow = 1.2
    later(150, () => setPhase(1))
    for (let i = 0; i < n; i++) later(150 + (i * grow * 1000) / n, () => sfx.arp(i, n))
    later(150 + grow * 1000 + 150, () => {
      setPhase(2)
      sfx.drop()
    })
    later(150 + grow * 1000 + 700, () => setPhase(3))
    const t = timers.current
    return () => t.forEach(clearTimeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Percentile count-up: fast ticking that slows at the end.
  useEffect(() => {
    if (phase !== 3) return
    const dur = reduce ? 300 : 1300
    const start = performance.now()
    let lastShown = -1
    let lastTick = 0
    let raf = 0
    const frame = (now: number) => {
      const t = Math.min(1, (now - start) / dur)
      const eased = 1 - Math.pow(1 - t, 3)
      const v = pct * eased
      setCount(v)
      const shown = Math.round(v)
      if (shown !== lastShown && now - lastTick > 28) {
        sfx.count()
        lastTick = now
        lastShown = shown
      }
      if (t < 1) raf = requestAnimationFrame(frame)
      else setPhase(4)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [phase, pct, reduce])

  const onReadDone = () => {
    if (phase !== 4) return
    if (tier === 'top') sfx.fanfare()
    if (tier === 'bottom') sfx.womp()
    setPhase(tier === 'mid' ? 6 : 5)
  }

  const skip = () => {
    if (phase >= 6) return
    timers.current.forEach(clearTimeout)
    setCount(pct)
    setPhase(6)
  }

  // Where to next?
  const day = playablePuzzles(pz.day)
  const nextUnplayed = day.find((p) => !results[resultKey(p.day, p.index)])
  const dayDone = !nextUnplayed
  const shownPct = Math.round(count)
  const shownOutwitted = Math.round((count / 100) * (ev.crowdSize - 1))

  return (
    <div className="flex flex-col gap-4 pb-8" onClick={phase < 4 ? skip : undefined}>
      {phase === 5 && tier === 'top' && <Confetti />}

      <div className="flex items-center justify-between">
        <div className="font-pixel text-[9px] text-mint">
          DAY {pz.day} · {pz.title.toUpperCase()}
        </div>
        <div className="font-pixel text-[9px] text-parchment/60">{fmt(ev.crowdSize)} MINDS</div>
      </div>

      {ev.chart.kind === 'bars' ? <Histogram chart={ev.chart} phase={phase >= 2 ? 2 : phase} /> : <Heatmap chart={ev.chart} phase={phase >= 2 ? 2 : phase} />}

      {ev.chart.caption && phase >= 2 && (
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm text-parchment/70 -mt-2 px-1">
          {ev.chart.caption}
        </motion.p>
      )}

      {/* percentile */}
      <div className="pixel-panel p-4 text-center min-h-[124px] flex flex-col items-center justify-center">
        {phase >= 3 ? (
          <>
            <div className="font-pixel text-[9px] text-parchment/60 mb-2">BETTER THAN</div>
            <motion.div
              animate={phase >= 4 && !reduce ? { scale: [1, 1.15, 1] } : undefined}
              transition={{ duration: 0.3 }}
              className={`font-pixel text-4xl ${pct >= 200 / 3 ? 'text-mint' : pct < 100 / 3 ? 'text-rose' : 'text-torch'} drop-shadow-[4px_4px_0_var(--color-ink)]`}
            >
              {shownPct}%
            </motion.div>
            <div className="mt-3 text-base">
              You outwitted <span className="font-pixel text-sm text-torch">{fmt(shownOutwitted)}</span> minds
            </div>
          </>
        ) : (
          <div className="font-pixel text-[10px] text-parchment/40 blink">COUNTING MINDS…</div>
        )}
      </div>

      {phase >= 4 && <DialogueBox key="read" text={ev.read} instant={phase >= 6} onDone={onReadDone} mood={mood} />}
      {phase >= 5 && verdictLine && <DialogueBox key="verdict" text={verdictLine} mood={mood} onDone={() => setPhase(6)} />}

      {/* friends */}
      {phase >= 2 && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reduce ? 0 : 0.5 }} className="grid grid-cols-1 gap-1">
          <div className="font-pixel text-[9px] text-parchment/60 mb-1">FRIENDS</div>
          {ev.friends.map((f) => (
            <div key={f.name} className="flex items-center gap-2 text-[15px]">
              <FriendDot name={f.name} />
              <span className="text-parchment/90">
                {f.name} picked <span className="text-mint">{f.describe}</span>
              </span>
              <span className="ml-auto text-xs">{square(f.percentile)}</span>
            </div>
          ))}
        </motion.div>
      )}

      {phase >= 6 && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-3 mt-2">
          {nextUnplayed ? (
            <PixelButton variant="torch" size="lg" onClick={() => go({ name: 'puzzle', day: pz.day, index: nextUnplayed.index })}>
              NEXT PUZZLE ▶
            </PixelButton>
          ) : (
            <PixelButton variant="torch" size="lg" onClick={() => go({ name: 'summary', day: pz.day })}>
              {dayDone ? 'DAY SUMMARY ▶' : 'HOME'}
            </PixelButton>
          )}
          <PixelButton size="sm" onClick={() => go({ name: 'home' })}>
            HOME
          </PixelButton>
        </motion.div>
      )}

      {phase < 4 && <div className="text-center font-pixel text-[8px] text-parchment/30">TAP TO SKIP</div>}
    </div>
  )
}
