import { motion } from 'framer-motion'
import { sfx } from '../../audio/sfx'

/** Number pad for 1–N with a pixel display. */
export function NumPad({ n, value, onChange }: { n: number; value: number | null; onChange: (v: number | null) => void }) {
  const digits = String(n).length
  const text = value === null ? '' : String(value)

  const press = (d: number) => {
    const next = Number((text + d).slice(-digits))
    if (next < 1 || next > n) {
      // Overflow: start a fresh number with this digit, if valid.
      if (d >= 1 && d <= n) {
        sfx.blip(3)
        onChange(d)
      } else sfx.blip(-6)
      return
    }
    sfx.blip(3 + d)
    onChange(next)
  }
  const back = () => {
    sfx.blip(-3)
    const t = text.slice(0, -1)
    onChange(t ? Number(t) : null)
  }

  const keys: (number | 'back' | 'clear')[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 'clear', 0, 'back']
  return (
    <div className="flex flex-col gap-3">
      <div className="pixel-panel !bg-night py-4 flex items-center justify-center gap-3">
        <motion.span
          key={text}
          initial={{ scale: 1.2 }}
          animate={{ scale: 1 }}
          className={`font-pixel text-4xl ${value === null ? 'text-parchment/30' : 'text-torch'} drop-shadow-[3px_3px_0_var(--color-ink)]`}
        >
          {text || '?'.repeat(Math.min(digits, 3))}
        </motion.span>
        <span className="font-pixel text-[9px] text-parchment/50 self-end mb-1">/ {n.toLocaleString('en-US')}</span>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {keys.map((k) => (
          <button
            key={String(k)}
            type="button"
            aria-label={k === 'back' ? 'Backspace' : k === 'clear' ? 'Clear' : String(k)}
            onClick={() => (k === 'back' ? back() : k === 'clear' ? (sfx.blip(-6), onChange(null)) : press(k))}
            className="font-pixel text-lg h-14 border-4 border-brick bg-stone shadow-[4px_4px_0_0_var(--color-ink)]
              active:translate-x-1 active:translate-y-1 active:shadow-none active:bg-brick transition-[transform,box-shadow] duration-75"
          >
            {k === 'back' ? '⌫' : k === 'clear' ? <span className="text-[10px] text-rose">CLR</span> : k}
          </button>
        ))}
      </div>
    </div>
  )
}
