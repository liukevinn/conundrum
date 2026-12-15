import { motion } from 'framer-motion'
import { useMemo } from 'react'
import { DialogueBox } from '../components/DialogueBox'
import { FriendDot } from '../components/Histogram'
import { playablePuzzles } from '../data/puzzles'
import { square } from '../engine/score'
import { standings } from '../state/friends'
import { currentDay, resultKey, useStore } from '../state/store'

const MEDALS = ['🥇', '🥈', '🥉']

export function FriendStandings({ day, compact = false }: { day: number; compact?: boolean }) {
  const state = useStore((s) => s)
  const rows = useMemo(() => standings(state, day), [state, day])
  const playedAny = rows.find((r) => r.you)!.picks.some((p) => p.percentile !== null)

  return (
    <div className="pixel-panel p-3">
      <div className="font-pixel text-[9px] text-parchment/60 mb-3">DAY {day} · FRIENDS</div>
      {!playedAny && <p className="text-parchment/60 text-[15px] mb-2">Play a puzzle to see how your friends did.</p>}
      <ol className="flex flex-col gap-2">
        {rows.map((r, i) => (
          <motion.li
            key={r.name}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className={`border-4 p-2 ${r.you ? 'border-torch bg-night' : 'border-brick bg-night/40'}`}
          >
            <div className="flex items-center gap-2">
              <span className={`w-6 text-center ${playedAny && MEDALS[i] ? 'text-lg leading-none' : 'font-pixel text-[10px]'}`}>{playedAny ? (MEDALS[i] ?? i + 1) : '–'}</span>
              {r.you ? (
                <div className="w-[14px] h-[14px] bg-torch border-2 border-ink" />
              ) : (
                <FriendDot name={r.name} />
              )}
              <span className={`flex-1 ${r.you ? 'text-torch' : ''}`}>{r.name}</span>
              <span className="text-xs tracking-widest">{r.picks.map((p) => (p.percentile === null ? '⬛' : square(p.percentile))).join('')}</span>
              <span className="font-pixel text-[11px] w-8 text-right">{playedAny ? Math.round(r.score) : '–'}</span>
            </div>
            {!compact && (
              <div className="flex flex-wrap gap-x-3 gap-y-1 mt-1 pl-8 text-[13px] text-parchment/70">
                {r.picks.map((p) => (
                  <span key={p.pz.index}>
                    <span className="text-parchment/40">{p.pz.title}:</span> {p.describe ?? <span className="text-parchment/40">🔒 hidden</span>}
                  </span>
                ))}
              </div>
            )}
          </motion.li>
        ))}
      </ol>
    </div>
  )
}

export function Friends() {
  const state = useStore((s) => s)
  const day = currentDay(state)
  const played = playablePuzzles(day).some((p) => state.results[resultKey(day, p.index)])
  return (
    <div className="flex flex-col gap-4 pb-6">
      <DialogueBox
        key={String(played)}
        text={played ? 'Your friends think they know how you think. **Prove them wrong.**' : "Friends' picks stay hidden until you play the same puzzle. No peeking."}
      />
      <FriendStandings day={day} />
    </div>
  )
}
