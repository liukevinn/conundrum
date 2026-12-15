import { motion, useReducedMotion } from 'framer-motion'
import { useMemo } from 'react'
import { DialogueBox } from '../components/DialogueBox'
import { Nix } from '../components/Nix'
import { Radar } from '../components/Radar'
import { TIER_COLOR } from '../components/TierChip'
import { TIERS, topTrait } from '../engine/score'
import { TRAITS, type Trait } from '../engine/types'
import { profile } from '../state/progress'
import { useStore } from '../state/store'

const TRAIT_BLURB: Record<Trait, string> = {
  Depth: 'How many steps ahead you think.',
  Contrarian: 'How well you dodge the herd.',
  Strategy: 'How you fare in head-to-head battles.',
  Greed: 'How much you take without breaking things.',
  Trust: 'How well you bet on others.',
  Risk: 'How close to the edge you play.',
  Conformity: 'How well you read the crowd.',
}

function Sparkline({ values }: { values: number[] }) {
  const W = 300
  const H = 60
  if (values.length < 2) return <div className="text-parchment/40 text-sm py-4 text-center">Play two days to see your rating move.</div>
  const xs = values.map((_, i) => (i / (values.length - 1)) * (W - 8) + 4)
  const ys = values.map((v) => H - 4 - (v / 100) * (H - 8))
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-16" shapeRendering="crispEdges">
      {[40, 55, 70, 85].map((t) => (
        <line key={t} x1={0} x2={W} y1={H - 4 - (t / 100) * (H - 8)} y2={H - 4 - (t / 100) * (H - 8)} stroke="#2D2556" strokeDasharray="4 4" />
      ))}
      <polyline points={xs.map((x, i) => `${x},${ys[i]}`).join(' ')} fill="none" stroke="#F5C542" strokeWidth={3} strokeLinejoin="miter" />
      {xs.map((x, i) => (
        <rect key={i} x={x - 3} y={ys[i] - 3} width={6} height={6} fill={i === xs.length - 1 ? '#3EE6C8' : '#F5C542'} />
      ))}
    </svg>
  )
}

/** Trading-card frame: tier-colored border, archetype title, pixel radar, streak flame, holo shimmer at Mastermind+. */
export function MindCard({ p }: { p: ReturnType<typeof profile> }) {
  const reduce = useReducedMotion()
  const color = TIER_COLOR[p.tier]
  const holo = p.tier === 'Mastermind' || p.tier === 'Enigma'
  const top = topTrait(p.traits)
  return (
    <motion.div
      initial={reduce ? { opacity: 0 } : { rotateY: 80, opacity: 0 }}
      animate={reduce ? { opacity: 1 } : { rotateY: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 120, damping: 14 }}
      className="relative p-[6px] shadow-[6px_6px_0_0_var(--color-ink)]"
      style={{ background: color }}
    >
      <div className="relative bg-stone border-4 border-ink p-4 overflow-hidden">
        {holo && <div className="holo absolute inset-0 pointer-events-none" />}
        <div className="flex items-start justify-between">
          <div>
            <div className="font-pixel text-[8px] mb-2" style={{ color }}>
              {p.tier.toUpperCase()} · CHAMBER {TIERS.indexOf(p.tier) + 1}/5
            </div>
            <div className="font-pixel text-[15px] leading-snug text-parchment drop-shadow-[2px_2px_0_var(--color-ink)]">
              {p.archetype ?? 'An Unknown Mind'}
            </div>
            <div className="text-[14px] text-parchment/60 mt-1">{top ? `Strongest trait: ${top}` : 'Play a puzzle to reveal your mind.'}</div>
          </div>
          <div className="bg-night border-4 border-brick p-1 shrink-0">
            <Nix size={40} bob={false} mood={holo ? 'happy' : 'smug'} />
          </div>
        </div>

        <div className="my-2 -mx-2">
          <Radar traits={p.traits} size={190} color={color} />
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="bg-night border-4 border-brick py-2">
            <div className="font-pixel text-[7px] text-parchment/60">RATING</div>
            <div className="font-pixel text-base mt-1" style={{ color }}>
              {p.days.length ? Math.round(p.rating) : '–'}
            </div>
          </div>
          <div className="bg-night border-4 border-brick py-2">
            <div className="font-pixel text-[7px] text-parchment/60">STREAK</div>
            <div className="font-pixel text-base mt-1 text-torch">
              <motion.span
                className="inline-block"
                animate={p.streak > 0 && !reduce ? { scale: [1, 1.2, 1], rotate: [0, -6, 0] } : undefined}
                transition={{ duration: 0.8, repeat: Infinity }}
              >
                🔥
              </motion.span>
              {p.streak}
            </div>
          </div>
          <div className="bg-night border-4 border-brick py-2">
            <div className="font-pixel text-[7px] text-parchment/60">PLAYED</div>
            <div className="font-pixel text-base mt-1 text-mint">{p.played}</div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export function Profile() {
  const state = useStore((s) => s)
  const p = useMemo(() => profile(state), [state])
  return (
    <div className="flex flex-col gap-5 pb-6">
      <MindCard p={p} />

      <div className="pixel-panel p-3">
        <div className="font-pixel text-[9px] text-parchment/60 mb-2">RATING HISTORY</div>
        <Sparkline values={p.history} />
        <div className="flex justify-between font-pixel text-[7px] text-parchment/40 mt-1">
          <span>PAWN &lt;40</span>
          <span>TRICKSTER</span>
          <span>SCHEMER</span>
          <span>MASTERMIND</span>
          <span>ENIGMA 85+</span>
        </div>
      </div>

      <div className="pixel-panel p-3 flex flex-col gap-3">
        <div className="font-pixel text-[9px] text-parchment/60">TRAITS</div>
        {TRAITS.map((t) => {
          const v = p.traits[t]
          return (
            <div key={t} className={v === null ? 'opacity-40' : ''}>
              <div className="flex justify-between items-baseline">
                <span className="font-pixel text-[9px]">{t.toUpperCase()}</span>
                <span className="font-pixel text-[10px] text-torch">{v === null ? '?' : Math.round(v)}</span>
              </div>
              <div className="h-3 bg-night border-2 border-brick mt-1">
                <motion.div className="h-full bg-torch" initial={{ width: 0 }} animate={{ width: `${v ?? 0}%` }} transition={{ duration: 0.6 }} />
              </div>
              <div className="text-[13px] text-parchment/50 mt-1">{v === null ? 'Untested. No puzzle has measured this yet.' : TRAIT_BLURB[t]}</div>
            </div>
          )
        })}
      </div>

      {p.played === 0 && <DialogueBox text="An empty card. Nix cannot read a mind that hasn't played." />}
    </div>
  )
}
