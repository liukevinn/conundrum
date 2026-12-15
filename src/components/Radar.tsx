import { useEffect, useRef } from 'react'
import type { TraitScores } from '../engine/score'
import { TRAITS } from '../engine/types'

const RES = 72 // low-res canvas, scaled up with pixelated rendering

/** Pixel radar chart: drawn on a tiny canvas and scaled up. Untested traits are greyed with "?". */
export function Radar({ traits, size = 220, color = '#F5C542' }: { traits: TraitScores; size?: number; color?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const n = TRAITS.length
  const c = RES / 2
  const R = RES / 2 - 6
  const pt = (i: number, r: number) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n
    return [c + Math.cos(a) * r, c + Math.sin(a) * r] as const
  }

  useEffect(() => {
    const cv = ref.current
    const ctx = cv?.getContext('2d')
    if (!cv || !ctx) return
    ctx.clearRect(0, 0, RES, RES)
    ctx.lineWidth = 1
    // rings
    for (const f of [0.25, 0.5, 0.75, 1]) {
      ctx.beginPath()
      for (let i = 0; i <= n; i++) {
        const [x, y] = pt(i % n, R * f)
        if (i) ctx.lineTo(Math.round(x) + 0.5, Math.round(y) + 0.5)
        else ctx.moveTo(Math.round(x) + 0.5, Math.round(y) + 0.5)
      }
      ctx.strokeStyle = f === 1 ? '#3A2F6B' : '#2D2556'
      ctx.stroke()
    }
    // spokes
    TRAITS.forEach((t, i) => {
      const [x, y] = pt(i, R)
      ctx.beginPath()
      ctx.moveTo(c + 0.5, c + 0.5)
      ctx.lineTo(Math.round(x) + 0.5, Math.round(y) + 0.5)
      ctx.strokeStyle = traits[t] === null ? '#241D47' : '#3A2F6B'
      ctx.stroke()
    })
    // shape
    const known = TRAITS.some((t) => traits[t] !== null)
    if (known) {
      ctx.beginPath()
      TRAITS.forEach((t, i) => {
        const v = traits[t] ?? 0
        const [x, y] = pt(i, R * Math.max(0.06, v / 100))
        if (i) ctx.lineTo(Math.round(x), Math.round(y))
        else ctx.moveTo(Math.round(x), Math.round(y))
      })
      ctx.closePath()
      ctx.fillStyle = color + '55'
      ctx.fill()
      ctx.strokeStyle = color
      ctx.stroke()
      TRAITS.forEach((t, i) => {
        if (traits[t] === null) return
        const [x, y] = pt(i, R * Math.max(0.06, (traits[t] as number) / 100))
        ctx.fillStyle = '#F3EEFE'
        ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 2, 2)
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [traits, color])

  return (
    <div className="relative mx-auto" style={{ width: size + 90, height: size + 40 }}>
      <canvas
        ref={ref}
        width={RES}
        height={RES}
        className="absolute"
        style={{ width: size, height: size, left: 45, top: 20, imageRendering: 'pixelated' }}
        aria-label="Trait radar chart"
        role="img"
      />
      {TRAITS.map((t, i) => {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / n
        const x = 45 + size / 2 + Math.cos(a) * (size / 2 + 18)
        const y = 20 + size / 2 + Math.sin(a) * (size / 2 + 12)
        const v = traits[t]
        return (
          <div
            key={t}
            className={`absolute -translate-x-1/2 -translate-y-1/2 text-center leading-tight ${v === null ? 'text-parchment/30' : 'text-parchment'}`}
            style={{ left: x, top: y }}
          >
            <div className="font-pixel text-[7px] whitespace-nowrap">{t.toUpperCase()}</div>
            <div className={`font-pixel text-[9px] ${v === null ? '' : 'text-torch'}`}>{v === null ? '?' : Math.round(v)}</div>
          </div>
        )
      })}
    </div>
  )
}
