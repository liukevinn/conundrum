import { motion } from 'framer-motion'
import { useState } from 'react'
import { sfx } from '../../audio/sfx'
import type { M7Pick, M7Puzzle } from '../../engine/types'

type Partial7 = { hide?: number; seek?: number }

/** Tap the grid twice: first to hide (🙈), then to search (🔦). Tabs let you move either. */
export function HideSeekInput({ pz, value, onChange }: { pz: M7Puzzle; value: Partial7 | null; onChange: (v: M7Pick | Partial7) => void }) {
  const v = value ?? {}
  const [mode, setMode] = useState<'hide' | 'seek'>(v.hide === undefined ? 'hide' : 'seek')
  const G = pz.grid
  const coord = (i: number) => `${String.fromCharCode(65 + (i % G))}${Math.floor(i / G) + 1}`

  const tap = (i: number) => {
    if (mode === 'hide') {
      sfx.blip(2)
      onChange({ ...v, hide: i })
      if (v.seek === undefined) setMode('seek')
    } else {
      sfx.blip(9)
      onChange({ ...v, seek: i })
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-2">
        {(['hide', 'seek'] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => {
              sfx.blip()
              setMode(m)
            }}
            className={`border-4 py-2 flex items-center justify-center gap-2 ${mode === m ? 'border-torch bg-night text-torch' : 'border-brick bg-stone text-parchment/70'}`}
          >
            <span className="text-lg">{m === 'hide' ? '🙈' : '🔦'}</span>
            <span className="font-pixel text-[9px]">
              {m === 'hide' ? '1 HIDE' : '2 SEARCH'}
              {v[m] !== undefined && <span className="text-mint"> {coord(v[m]!)}</span>}
            </span>
          </button>
        ))}
      </div>
      <div className="pixel-panel !p-2">
        <div className="grid gap-[3px] aspect-square" style={{ gridTemplateColumns: `repeat(${G}, 1fr)` }}>
          {Array.from({ length: G * G }, (_, i) => {
            const isHide = v.hide === i
            const isSeek = v.seek === i
            return (
              <button
                key={i}
                type="button"
                aria-label={`Cell ${coord(i)}`}
                onClick={() => tap(i)}
                className={`relative flex items-center justify-center text-[22px] leading-none border-2 transition-colors
                  ${isHide || isSeek ? 'border-torch bg-night' : 'border-transparent bg-brick hover:bg-brick/70 active:bg-torch/40'}`}
              >
                {isHide && (
                  <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 600, damping: 14 }}>
                    🙈
                  </motion.span>
                )}
                {isSeek && (
                  <motion.span
                    className={isHide ? 'absolute -bottom-1 -right-1 text-[12px]' : ''}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 600, damping: 14 }}
                  >
                    🔦
                  </motion.span>
                )}
              </button>
            )
          })}
        </div>
      </div>
      <p className="text-[14px] text-parchment/60 text-center">
        {mode === 'hide' ? 'Tap a square to hide in.' : 'Tap a square to search.'}
      </p>
    </div>
  )
}
