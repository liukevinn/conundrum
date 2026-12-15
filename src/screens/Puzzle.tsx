import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { sfx } from '../audio/sfx'
import { DialogueBox } from '../components/DialogueBox'
import { PuzzleInput, isReady } from '../components/inputs'
import { LiveCounter } from '../components/LiveCounter'
import { useShake } from '../components/Shake'
import { playablePuzzles } from '../data/puzzles'
import type { Pick, Puzzle as Pz } from '../engine/types'
import { useNav } from '../nav'
import { lockIn } from '../state/progress'
import { getState, resultKey, useStore } from '../state/store'

export function Puzzle({ pz }: { pz: Pz }) {
  const go = useNav()
  const shake = useShake()
  const [pick, setPick] = useState<Pick | null>(null)
  const [locked, setLocked] = useState(false)
  const ready = isReady(pz, pick)
  const alreadyDone = useStore((s) => !!s.results[resultKey(pz.day, pz.index)])

  // Opening a puzzle that's already locked in shows its (static) reveal instead.
  useEffect(() => {
    if (alreadyDone && !locked) go({ name: 'reveal', day: pz.day, index: pz.index, fresh: false })
  }, [alreadyDone, locked, go, pz.day, pz.index])
  const total = playablePuzzles(pz.day).length
  const pos = playablePuzzles(pz.day).findIndex((p) => p.index === pz.index) + 1

  const onLock = () => {
    if (!ready || locked || pick === null) return
    setLocked(true)
    sfx.thunk()
    shake()
    setTimeout(() => sfx.stamp(), 90)
    // Let the stamp land before the (possibly heavy) evaluation.
    setTimeout(() => {
      lockIn(getState(), pz, pick)
      setTimeout(() => go({ name: 'reveal', day: pz.day, index: pz.index, fresh: true }), 450)
    }, 120)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && !(e.target instanceof HTMLButtonElement)) onLock()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <div className="flex flex-col gap-4 pb-8">
      <div className="flex items-center justify-between">
        <button className="font-pixel text-[10px] text-parchment/70 py-2" onClick={() => go({ name: 'home' })}>
          ◀ BACK
        </button>
        <LiveCounter day={pz.day} />
      </div>

      <div>
        <div className="font-pixel text-[9px] text-mint mb-2">
          DAY {pz.day} · {pz.role === 'headline' ? 'HEADLINE' : 'QUICK'} · {pos}/{total}
        </div>
        <h1 className="font-pixel text-lg leading-relaxed text-parchment drop-shadow-[3px_3px_0_var(--color-ink)]">{pz.title}</h1>
      </div>

      <DialogueBox key={pz.prompt} text={pz.tease ? `${pz.prompt} ${pz.tease}` : pz.prompt} />

      <div className={`transition-opacity ${locked ? 'pointer-events-none opacity-60' : ''}`}>
        <PuzzleInput pz={pz} value={pick} onChange={setPick} />
      </div>

      <div className="relative mt-2">
        <AnimatePresence mode="wait" initial={false}>
          {!locked ? (
            <motion.button
              key="lock"
              exit={{ opacity: 0 }}
              disabled={!ready}
              onClick={onLock}
              className="w-full font-pixel text-lg py-5 border-4 border-ink bg-torch text-ink shadow-[6px_6px_0_0_var(--color-ink)]
                enabled:active:translate-x-1 enabled:active:translate-y-1 enabled:active:shadow-[2px_2px_0_0_var(--color-ink)]
                disabled:bg-brick disabled:text-parchment/40 transition-[transform,box-shadow,background-color] duration-75"
            >
              {ready ? 'LOCK IN' : pz.mechanic === 'M8' ? 'PLACE ALL SOLDIERS' : 'MAKE YOUR PICK'}
            </motion.button>
          ) : (
            <motion.div
              key="locked"
              initial={{ scale: 1.8, rotate: -14, opacity: 0 }}
              animate={{ scale: 1, rotate: -4, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 700, damping: 18 }}
              className="w-full font-pixel text-lg py-5 border-4 border-rose text-rose text-center bg-night shadow-[0_0_0_4px_var(--color-night),0_0_0_8px_var(--color-rose)]"
            >
              LOCKED
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
