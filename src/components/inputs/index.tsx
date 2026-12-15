import { AnimatePresence, motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { THROWS } from '../../engine/mechanics/m9'
import type { M18Pick, M5Pick, M7Pick, Pick, Puzzle } from '../../engine/types'
import { BlottoInput } from './Blotto'
import { HideSeekInput } from './HideSeek'
import { NumPad } from './NumPad'
import { PixelSlider } from './PixelSlider'
import { OptionGrid } from './Tiles'

interface Props {
  pz: Puzzle
  value: Pick | null
  onChange: (v: Pick | null) => void
}

/** Pick a side, then predict a % (M5 The Bar and M18 Read the Room). */
function SideThenPredict({
  options,
  side,
  predict,
  onSide,
  onPredict,
  question,
}: {
  options: { label: string; emoji?: string }[]
  side: number | null
  predict: number | null
  onSide: (i: number) => void
  onPredict: (v: number) => void
  question: string
}) {
  return (
    <div className="flex flex-col gap-4">
      <OptionGrid options={options} value={side} onChange={onSide} />
      <AnimatePresence>
        {side !== null && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="pixel-panel p-3">
            <div className="font-pixel text-[9px] text-mint leading-relaxed">{question}</div>
            <PixelSlider label={question} value={predict} onChange={onPredict} suffix="%" rest={50} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/** Renders the right input for a puzzle's mechanic. */
export function PuzzleInput({ pz, value, onChange }: Props): ReactNode {
  switch (pz.mechanic) {
    case 'M1':
      return <PixelSlider label="Your number" value={value as number | null} onChange={onChange} rest={50} />
    case 'M3':
      return <NumPad n={pz.n} value={value as number | null} onChange={onChange} />
    case 'M6':
    case 'M16':
      return <OptionGrid options={pz.options} value={value as number | null} onChange={onChange} />
    case 'M9':
      return (
        <OptionGrid
          options={THROWS.map((t, i) => ({ ...t, sub: `×${pz.payouts[i]}` }))}
          value={value as number | null}
          onChange={onChange}
        />
      )
    case 'M5': {
      const v = value as Partial<M5Pick> | null
      return (
        <SideThenPredict
          options={pz.options}
          side={v?.side ?? null}
          predict={v?.predict ?? null}
          onSide={(i) => onChange({ ...v, side: i as 0 | 1 } as M5Pick)}
          onPredict={(p) => onChange({ ...v, predict: p } as M5Pick)}
          question={`WHAT % OF PLAYERS PICK ${pz.options[0].label.toUpperCase()}?`}
        />
      )
    }
    case 'M18': {
      const v = value as Partial<M18Pick> | null
      const side = v?.yes === undefined ? null : v.yes ? 0 : 1
      return (
        <SideThenPredict
          options={[
            { label: 'Yes', emoji: '👍' },
            { label: 'No', emoji: '👎' },
          ]}
          side={side}
          predict={v?.predict ?? null}
          onSide={(i) => onChange({ ...v, yes: i === 0 } as M18Pick)}
          onPredict={(p) => onChange({ ...v, predict: p } as M18Pick)}
          question="WHAT % OF PLAYERS SAY YES?"
        />
      )
    }
    case 'M8':
      return <BlottoInput pz={pz} value={value as number[] | null} onChange={onChange} />
    case 'M7':
      return <HideSeekInput pz={pz} value={value as Partial<M7Pick> | null} onChange={(v) => onChange(v as M7Pick)} />
  }
}

/** Is the pick complete enough to lock in? */
export function isReady(pz: Puzzle, v: Pick | null): boolean {
  if (v === null || v === undefined) return false
  switch (pz.mechanic) {
    case 'M5':
      return typeof (v as Partial<M5Pick>).predict === 'number' && (v as Partial<M5Pick>).side !== undefined
    case 'M18':
      return typeof (v as Partial<M18Pick>).predict === 'number' && (v as Partial<M18Pick>).yes !== undefined
    case 'M8':
      return (v as number[]).reduce((s, x) => s + x, 0) === pz.soldiers
    case 'M7':
      return (v as Partial<M7Pick>).hide !== undefined && (v as Partial<M7Pick>).seek !== undefined
    default:
      return true
  }
}
