import { motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import { DialogueBox } from '../components/DialogueBox'
import { LiveCounter } from '../components/LiveCounter'
import { PixelButton } from '../components/PixelButton'
import { TierChip } from '../components/TierChip'
import { puzzlesForDay } from '../data/puzzles'
import { isPlayable } from '../engine/types'
import { square } from '../engine/score'
import { useNav } from '../nav'
import { isDayComplete, profile } from '../state/progress'
import { currentDay, resultKey, useStore } from '../state/store'

function useCountdown() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  const end = new Date(now)
  end.setHours(24, 0, 0, 0)
  const s = Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000))
  const p = (n: number) => String(n).padStart(2, '0')
  return `${p(Math.floor(s / 3600))}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}`
}

export function Home() {
  const go = useNav()
  const state = useStore((s) => s)
  const day = currentDay(state)
  const puzzles = puzzlesForDay(day)
  const prof = useMemo(() => profile(state), [state])
  const countdown = useCountdown()
  const done = isDayComplete(state, day)
  const played = puzzles.filter((p) => state.results[resultKey(day, p.index)]).length
  const firstOpen = puzzles.find((p) => isPlayable(p) && !state.results[resultKey(day, p.index)])

  const greeting = done
    ? 'Day complete. Come back tomorrow, if you dare.'
    : played > 0
      ? `${played} down. The crowd is still watching.`
      : `Day ${day}. Three riddles, five thousand rivals. Try not to be **predictable**.`

  return (
    <div className="flex flex-col gap-4 pb-6">
      <div className="flex items-center justify-between gap-2">
        <TierChip tier={prof.tier} rating={prof.rating} />
        <div className="font-pixel text-[10px] flex items-center gap-1">
          🔥 <span className="text-torch">{prof.streak}</span>
        </div>
      </div>

      <DialogueBox key={greeting} text={greeting} />

      <div className="flex items-center justify-between mt-1">
        <h2 className="font-pixel text-xs text-parchment">DAY {day}</h2>
        <LiveCounter day={day} />
      </div>

      <div className="flex flex-col gap-3">
        {puzzles.map((p, i) => {
          const r = state.results[resultKey(day, p.index)]
          const playable = isPlayable(p)
          const next = firstOpen === p
          return (
            <motion.button
              key={p.index}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.05 * i }}
              disabled={!playable}
              onClick={() =>
                playable && go(r ? { name: 'reveal', day, index: p.index, fresh: false } : { name: 'puzzle', day, index: p.index })
              }
              className={`text-left pixel-panel p-3 flex items-center gap-3 transition-transform
                enabled:active:translate-x-1 enabled:active:translate-y-1 enabled:active:shadow-none
                ${next ? '!border-torch' : ''} ${!playable ? 'opacity-50' : ''}`}
            >
              <div
                className={`w-12 h-12 shrink-0 flex items-center justify-center border-4 font-pixel text-base
                ${r ? 'border-ink bg-night' : next ? 'border-ink bg-torch text-ink' : 'border-brick bg-night text-parchment/60'}`}
              >
                {r ? square(r.percentile) : playable ? (next ? '▶' : '?') : '🔒'}
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-pixel text-[8px] text-mint mb-1">
                  {p.role === 'headline' ? 'HEADLINE · 50%' : 'QUICK · 25%'}
                </div>
                <div className="font-pixel text-[11px] leading-snug text-parchment">{p.title}</div>
                <div className="text-[13px] text-parchment/60 truncate mt-1">
                  {r ? `Better than ${Math.round(r.percentile)}%` : playable ? p.prompt : 'Coming soon'}
                </div>
              </div>
            </motion.button>
          )
        })}
      </div>

      {done && (
        <PixelButton variant="torch" size="lg" onClick={() => go({ name: 'summary', day })}>
          DAY SUMMARY ▶
        </PixelButton>
      )}

      <div className="text-center font-pixel text-[9px] text-parchment/50 mt-2">
        NEW RIDDLES IN <span className="text-parchment/80">{countdown}</span>
      </div>
    </div>
  )
}
