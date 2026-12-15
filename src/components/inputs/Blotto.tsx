import { motion, useReducedMotion } from 'framer-motion'
import { sfx } from '../../audio/sfx'
import type { M8Puzzle } from '../../engine/types'

/** A tiny pixel castle whose banner height shows the garrison. */
function Castle({ size }: { size: number }) {
  return (
    <svg viewBox="0 0 12 10" width={size} height={(size * 10) / 12} shapeRendering="crispEdges" aria-hidden>
      <rect x="0" y="2" width="2" height="2" fill="#8E80D6" />
      <rect x="5" y="2" width="2" height="2" fill="#8E80D6" />
      <rect x="10" y="2" width="2" height="2" fill="#8E80D6" />
      <rect x="0" y="4" width="12" height="6" fill="#8E80D6" />
      <rect x="1" y="4" width="10" height="1" fill="#CFC6F5" />
      <rect x="5" y="7" width="2" height="3" fill="#14102A" />
      <rect x="5" y="0" width="1" height="2" fill="#F3EEFE" />
      <rect x="6" y="0" width="2" height="1" fill="#FF5C8A" />
    </svg>
  )
}

/** Fields as castles, each with −/+ steppers and a soldier counter. Lock-in waits until all soldiers are placed. */
export function BlottoInput({ pz, value, onChange }: { pz: M8Puzzle; value: number[] | null; onChange: (v: number[]) => void }) {
  const reduce = useReducedMotion()
  const army = value ?? new Array<number>(pz.fields).fill(0)
  const used = army.reduce((s, x) => s + x, 0)
  const left = pz.soldiers - used

  const adjust = (i: number, d: number) => {
    const next = [...army]
    const delta = d > 0 ? Math.min(d, left) : Math.max(d, -next[i])
    if (delta === 0) {
      sfx.blip(-8)
      return
    }
    next[i] += delta
    sfx.blip(d > 0 ? 4 + Math.round((next[i] / pz.soldiers) * 12) : -2)
    onChange(next)
  }

  const cols = pz.fields <= 3 ? 'grid-cols-3' : pz.fields === 4 ? 'grid-cols-4' : 'grid-cols-5'
  const small = pz.fields > 3

  return (
    <div className="flex flex-col gap-3">
      <div className={`pixel-panel !bg-night p-3 flex items-center justify-between ${left === 0 ? '!border-mint' : ''}`}>
        <span className="font-pixel text-[9px] text-parchment/70">SOLDIERS LEFT</span>
        <motion.span
          key={left}
          initial={reduce ? {} : { scale: 1.3 }}
          animate={{ scale: 1 }}
          className={`font-pixel text-2xl ${left === 0 ? 'text-mint' : 'text-torch'}`}
        >
          {left}
        </motion.span>
      </div>
      <div className={`grid ${cols} gap-2`}>
        {army.map((x, i) => (
          <div key={i} className="pixel-panel !p-2 flex flex-col items-center gap-2">
            <div className="font-pixel text-[8px] text-mint">
              {String.fromCharCode(65 + i)}
              {pz.fieldValues ? ` · ${pz.fieldValues[i]}PT` : ''}
            </div>
            <Castle size={small ? 40 : 56} />
            <div className="w-full h-16 bg-night border-2 border-brick flex items-end">
              <motion.div className="w-full bg-torch" animate={{ height: `${(x / pz.soldiers) * 100}%` }} transition={{ type: 'spring', stiffness: 400, damping: 30 }} />
            </div>
            <div className={`font-pixel ${small ? 'text-sm' : 'text-xl'} ${x > 0 ? 'text-torch' : 'text-parchment/40'}`}>{x}</div>
            <div className={`grid ${small ? 'grid-cols-2' : 'grid-cols-2'} gap-1 w-full`}>
              {[-1, 1, -10, 10].map((d) => (
                <button
                  key={d}
                  type="button"
                  aria-label={`${d > 0 ? 'Add' : 'Remove'} ${Math.abs(d)} on field ${String.fromCharCode(65 + i)}`}
                  onClick={() => adjust(i, d)}
                  className={`font-pixel ${small ? 'text-[8px] h-8' : 'text-[10px] h-9'} border-2 border-ink ${d > 0 ? 'bg-mint text-ink' : 'bg-brick text-parchment'}
                    active:translate-y-0.5 disabled:opacity-30`}
                  disabled={d > 0 ? left === 0 : x === 0}
                >
                  {d > 0 ? `+${d}` : `−${-d}`}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          className="flex-1 font-pixel text-[9px] py-2 border-4 border-brick bg-stone"
          onClick={() => {
            sfx.blip(2)
            const base = Math.floor(pz.soldiers / pz.fields)
            const even = army.map((_, i) => base + (i < pz.soldiers - base * pz.fields ? 1 : 0))
            onChange(even)
          }}
        >
          SPLIT EVENLY
        </button>
        <button
          type="button"
          className="flex-1 font-pixel text-[9px] py-2 border-4 border-brick bg-stone"
          onClick={() => {
            sfx.blip(-4)
            onChange(new Array<number>(pz.fields).fill(0))
          }}
        >
          CLEAR
        </button>
      </div>
    </div>
  )
}
