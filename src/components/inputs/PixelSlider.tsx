import { motion } from 'framer-motion'
import { useRef } from 'react'
import { sfx } from '../../audio/sfx'
import { PixelButton } from '../PixelButton'

interface Props {
  value: number | null
  onChange: (v: number) => void
  min?: number
  max?: number
  suffix?: string
  label: string
  /** Value the gem rests on before the first touch. */
  rest?: number
}

/** Big chunky slider: pixel track, draggable gem, Press Start readout above the thumb, −/+ nudges. */
export function PixelSlider({ value, onChange, min = 0, max = 100, suffix = '', label, rest }: Props) {
  const track = useRef<HTMLDivElement>(null)
  const last = useRef<number | null>(value)
  const shown = value ?? rest ?? Math.round((min + max) / 2)
  const frac = (shown - min) / (max - min)

  const set = (v: number) => {
    const c = Math.max(min, Math.min(max, Math.round(v)))
    if (c !== last.current) {
      last.current = c
      sfx.tick()
      onChange(c)
    }
  }

  const fromPointer = (clientX: number) => {
    const el = track.current
    if (!el) return
    const r = el.getBoundingClientRect()
    set(min + ((clientX - r.left) / r.width) * (max - min))
  }

  return (
    <div className="select-none">
      <div className="flex items-center gap-3">
        <PixelButton size="sm" aria-label="Decrease" onClick={() => set(shown - 1)} className="w-11 h-11 !p-0 text-base">
          −
        </PixelButton>
        <div className="relative flex-1 pt-14 pb-2">
          <div
            ref={track}
            role="slider"
            tabIndex={0}
            aria-label={label}
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuenow={value ?? undefined}
            className="relative h-8 bg-night border-4 border-brick touch-none cursor-pointer"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId)
              fromPointer(e.clientX)
            }}
            onPointerMove={(e) => {
              if (e.currentTarget.hasPointerCapture(e.pointerId)) fromPointer(e.clientX)
            }}
            onKeyDown={(e) => {
              const step = e.shiftKey ? 10 : 1
              if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') set(shown - step)
              else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') set(shown + step)
              else if (e.key === 'Home') set(min)
              else if (e.key === 'End') set(max)
              else return
              e.preventDefault()
            }}
          >
            {/* tick marks every 10% */}
            {Array.from({ length: 9 }, (_, i) => (
              <div key={i} className="absolute top-0 bottom-0 w-[2px] bg-brick" style={{ left: `${(i + 1) * 10}%` }} />
            ))}
            <div
              className={`absolute inset-y-0 left-0 ${value === null ? 'bg-brick/40' : 'bg-torch/70'}`}
              style={{ width: `${frac * 100}%` }}
            />
            {/* gem + readout */}
            <div className="absolute top-1/2 h-0 w-0 pointer-events-none" style={{ left: `${frac * 100}%` }}>
              <div className="absolute bottom-8 left-0 -translate-x-1/2 font-pixel text-xl whitespace-nowrap drop-shadow-[2px_2px_0_var(--color-ink)]">
                {value === null ? <span className="text-parchment/50">??</span> : <span className="text-torch">{value}{suffix}</span>}
              </div>
              <motion.div
                key={value === null ? 'idle' : 'live'}
                initial={{ scale: value === null ? 1 : 1.25 }}
                animate={{ scale: 1 }}
                className={`absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 w-9 h-9 rotate-45 border-4 border-ink ${value === null ? 'bg-brick' : 'bg-torch'} shadow-[3px_3px_0_0_var(--color-ink)]`}
              >
                <div className="w-2 h-2 bg-parchment/80 m-[4px]" />
              </motion.div>
            </div>
          </div>
          <div className="flex justify-between font-pixel text-[9px] text-parchment/50 mt-3">
            <span>{min}{suffix}</span>
            <span>{max}{suffix}</span>
          </div>
        </div>
        <PixelButton size="sm" aria-label="Increase" onClick={() => set(shown + 1)} className="w-11 h-11 !p-0 text-base">
          +
        </PixelButton>
      </div>
    </div>
  )
}
