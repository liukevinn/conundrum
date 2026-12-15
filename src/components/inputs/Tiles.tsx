import { motion, useReducedMotion } from 'framer-motion'
import type { ReactNode } from 'react'
import { sfx } from '../../audio/sfx'

interface TileProps {
  selected: boolean
  onClick: () => void
  children: ReactNode
  className?: string
  label: string
}

/** Large option tile. Selected = torch border plus a bounce. */
export function Tile({ selected, onClick, children, className = '', label }: TileProps) {
  const reduce = useReducedMotion()
  return (
    <motion.button
      type="button"
      aria-pressed={selected}
      aria-label={label}
      animate={selected && !reduce ? { scale: [1, 1.08, 0.97, 1], y: [0, -6, 0, 0] } : { scale: 1, y: 0 }}
      transition={{ duration: 0.32 }}
      onClick={() => {
        sfx.blip(selected ? 0 : 5)
        onClick()
      }}
      className={`relative flex flex-col items-center justify-center gap-1 border-4 p-2 min-h-[84px]
        shadow-[4px_4px_0_0_var(--color-ink)] active:translate-x-1 active:translate-y-1 active:shadow-none transition-[box-shadow,transform,background-color] duration-75
        ${selected ? 'border-torch bg-night' : 'border-brick bg-stone'} ${className}`}
    >
      {children}
    </motion.button>
  )
}

export interface TileOption {
  label: string
  emoji?: string
  sub?: string
}

export function OptionGrid({
  options,
  value,
  onChange,
}: {
  options: TileOption[]
  value: number | null
  onChange: (i: number) => void
}) {
  const many = options.length > 10
  const cols = many ? 'grid-cols-5' : options.length === 4 || options.length === 2 ? 'grid-cols-2' : 'grid-cols-3'
  return (
    <div className={`grid ${cols} gap-3`}>
      {options.map((o, i) => (
        <Tile key={i} label={o.label} selected={value === i} onClick={() => onChange(i)} className={many ? '!min-h-[56px] !p-1' : ''}>
          {o.emoji ? (
            <>
              <span className="text-[34px] leading-none">{o.emoji}</span>
              <span className={`text-[14px] leading-tight text-center ${value === i ? 'text-torch' : 'text-parchment/80'}`}>{o.label}</span>
            </>
          ) : (
            <span className={`font-pixel ${o.label.length > 4 ? 'text-[10px]' : many ? 'text-sm' : 'text-lg'} ${value === i ? 'text-torch' : ''}`}>
              {o.label}
            </span>
          )}
          {o.sub && <span className={`font-pixel text-base ${value === i ? 'text-torch' : 'text-mint'}`}>{o.sub}</span>}
        </Tile>
      ))}
    </div>
  )
}
