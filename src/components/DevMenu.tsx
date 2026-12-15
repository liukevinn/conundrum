import { motion } from 'framer-motion'
import { useState } from 'react'
import { TOTAL_DAYS, puzzlesForDay } from '../data/puzzles'
import { isPlayable } from '../engine/types'
import { isDayComplete } from '../state/progress'
import { actions, currentDay, realDay, useStore } from '../state/store'
import { PixelButton } from './PixelButton'

/** Hidden dev menu: day picker (1–30), reset progress, sound toggle. */
export function DevMenu({ onClose }: { onClose: () => void }) {
  const state = useStore((s) => s)
  const day = currentDay(state)
  const [peek, setPeek] = useState(day)
  const [confirmReset, setConfirmReset] = useState(false)
  const list = puzzlesForDay(peek)

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-40 bg-ink/80 flex items-end sm:items-center justify-center"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 40 }}
        animate={{ y: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="pixel-panel w-full max-w-[420px] max-h-[90vh] overflow-y-auto p-4 flex flex-col gap-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-pixel text-xs text-rose">DEV MENU</h2>
          <button className="font-pixel text-xs px-2" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <div>
          <div className="font-pixel text-[9px] text-parchment/60 mb-2">
            DAY (REAL: {realDay(state)}{state.dayOverride ? `, OVERRIDE: ${state.dayOverride}` : ''})
          </div>
          <div className="grid grid-cols-6 gap-1">
            {Array.from({ length: TOTAL_DAYS }, (_, i) => i + 1).map((d) => {
              const ps = puzzlesForDay(d)
              const n = ps.filter(isPlayable).length
              return (
                <button
                  key={d}
                  onClick={() => setPeek(d)}
                  className={`font-pixel text-[9px] py-2 border-4 relative
                    ${d === peek ? 'border-torch text-torch' : d === day ? 'border-mint text-mint' : 'border-brick text-parchment/80'}
                    ${n === 3 ? 'bg-night' : n === 0 ? 'bg-ink opacity-50' : 'bg-stone'}`}
                >
                  {d}
                  {isDayComplete(state, d) && <span className="absolute -top-1 -right-1 text-[8px]">✔</span>}
                </button>
              )
            })}
          </div>
          <div className="text-[12px] text-parchment/50 mt-1">Dark = fully playable · mid = partly · faded = coming soon</div>
        </div>

        <div className="bg-night border-4 border-brick p-3 flex flex-col gap-2">
          <div className="font-pixel text-[9px] text-torch">DAY {peek}</div>
          {list.map((p) => (
            <div key={p.index} className="flex items-start gap-2 text-[14px]">
              <span className="font-pixel text-[8px] text-mint w-10 shrink-0 mt-1">{p.mechanic}</span>
              <span className={isPlayable(p) ? '' : 'text-parchment/40'}>
                {p.title}
                {!isPlayable(p) && <span className="font-pixel text-[7px] ml-2 text-rose">SOON</span>}
              </span>
            </div>
          ))}
          <div className="flex gap-2 mt-2">
            <PixelButton
              size="sm"
              variant="torch"
              disabled={!list.some(isPlayable)}
              onClick={() => {
                actions.setDay(peek)
                onClose()
              }}
            >
              GO TO DAY {peek}
            </PixelButton>
            {state.dayOverride !== null && (
              <PixelButton size="sm" onClick={() => actions.setDay(null)}>
                USE REAL DAY
              </PixelButton>
            )}
          </div>
        </div>

        <div className="flex gap-2 flex-wrap">
          <PixelButton size="sm" onClick={() => actions.setMuted(!state.muted)}>
            SOUND: {state.muted ? 'OFF' : 'ON'}
          </PixelButton>
          {!confirmReset ? (
            <PixelButton size="sm" variant="rose" onClick={() => setConfirmReset(true)}>
              RESET PROGRESS
            </PixelButton>
          ) : (
            <PixelButton
              size="sm"
              variant="rose"
              onClick={() => {
                actions.reset()
                setConfirmReset(false)
                onClose()
              }}
            >
              REALLY RESET?
            </PixelButton>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}
