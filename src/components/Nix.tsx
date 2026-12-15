import { motion, useReducedMotion } from 'framer-motion'

export type Mood = 'smug' | 'happy' | 'sad'

/**
 * Nix the Sphinx: an original 16×14 pixel sprite. Cat body, wings, tiny crown.
 * Legend: c crown · g fur · G fur shade · k ink · e eye · p pupil · n nose · w wing · W wing shade
 */
const BASE = [
  '.....c.cc.c.....',
  '...g.cccccc.g...',
  '...gggggggggg...',
  '...ggkkggkkgg...',
  '...ggepggepgg...',
  '...gggggggggg...',
  '...ggggnngggg...',
  '....ggggggkg....',
  '.ww..gggggg..ww.',
  'wWw.gggggggg.wWw',
  '.wWwggggggggwWw.',
  '..wwgggGGgggww..',
  '....gGggggGg....',
  '...ggg.gg.ggg...',
]

const EYES: Record<Mood, [string, string]> = {
  smug: ['...ggkkggkkgg...', '...ggepggepgg...'],
  happy: ['...ggkggggkgg...', '...gkgkggkgkg...'],
  sad: ['...gkggggggkg...', '...ggpeggpegg...'],
}

const COLORS: Record<string, string> = {
  c: '#F5C542',
  g: '#D9A066',
  G: '#A8703E',
  k: '#14102A',
  e: '#3EE6C8',
  p: '#14102A',
  n: '#FF5C8A',
  w: '#CFC6F5',
  W: '#8E80D6',
}

export function Nix({ size = 64, mood = 'smug', bob = true }: { size?: number; mood?: Mood; bob?: boolean }) {
  const reduce = useReducedMotion()
  const rows = [...BASE]
  ;[rows[3], rows[4]] = EYES[mood]
  const rects: { x: number; y: number; c: string }[] = []
  rows.forEach((row, y) => [...row].forEach((ch, x) => COLORS[ch] && rects.push({ x, y, c: COLORS[ch] })))
  return (
    <motion.svg
      viewBox="0 0 16 14"
      width={size}
      height={(size * 14) / 16}
      shapeRendering="crispEdges"
      aria-label="Nix the Sphinx"
      role="img"
      animate={bob && !reduce ? { y: mood === 'happy' ? [0, -6, 0] : [0, -2, 0] } : undefined}
      transition={{ duration: mood === 'happy' ? 0.5 : 1.6, repeat: Infinity, ease: 'easeInOut' }}
    >
      {rects.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={1.02} height={1.02} fill={r.c} />
      ))}
    </motion.svg>
  )
}
