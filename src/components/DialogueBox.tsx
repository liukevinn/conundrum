import { useEffect, useMemo, useRef, useState } from 'react'
import { sfx } from '../audio/sfx'
import { Nix, type Mood } from './Nix'

/** Split "a **b** c" into styled segments. */
export function parseBold(text: string): { t: string; bold: boolean }[] {
  return text
    .split(/(\*\*[^*]+\*\*)/g)
    .filter(Boolean)
    .map((t) => (t.startsWith('**') ? { t: t.slice(2, -2), bold: true } : { t, bold: false }))
}

export function RichText({ text, upto = Infinity }: { text: string; upto?: number }) {
  const segs = parseBold(text)
  const starts = segs.map((_, i) => segs.slice(0, i).reduce((n, s) => n + s.t.length, 0))
  return (
    <>
      {segs.map((seg, i) => {
        const left = upto - starts[i]
        if (left <= 0) return null
        const shown = seg.t.slice(0, left)
        return seg.bold ? (
          <strong key={i} className="text-torch font-bold">
            {shown}
          </strong>
        ) : (
          <span key={i}>{shown}</span>
        )
      })}
    </>
  )
}

interface Props {
  text: string
  mood?: Mood
  /** Characters per second. */
  cps?: number
  instant?: boolean
  onDone?: () => void
  className?: string
}

/** Nix's portrait on the left; text types out at ~40 chars/sec with a soft blip per character. */
export function DialogueBox({ text, mood = 'smug', cps = 40, instant, onDone, className = '' }: Props) {
  const total = useMemo(() => parseBold(text).reduce((n, s) => n + s.t.length, 0), [text])
  const [shown, setShown] = useState(0)
  const doneRef = useRef(onDone)
  const skipRef = useRef(false)
  const moodRef = useRef(mood)
  useEffect(() => {
    doneRef.current = onDone
    moodRef.current = mood
  })

  useEffect(() => {
    if (instant) {
      doneRef.current?.()
      return
    }
    skipRef.current = false
    let n = 0
    const plain = parseBold(text).map((s) => s.t).join('')
    const id = setInterval(() => {
      n = skipRef.current ? total : n + 1
      setShown(n)
      if (n % 2 === 1 && plain[n - 1] && plain[n - 1] !== ' ') sfx.talk(moodRef.current)
      if (n >= total) {
        clearInterval(id)
        doneRef.current?.()
      }
    }, 1000 / cps)
    return () => clearInterval(id)
  }, [text, total, cps, instant])

  const visible = instant ? total : shown
  const typing = visible < total
  return (
    <div
      className={`pixel-panel flex gap-3 p-3 ${className}`}
      onClick={() => {
        if (typing) skipRef.current = true
      }}
    >
      <div className="shrink-0 self-start bg-night border-4 border-brick p-1">
        <Nix size={48} mood={mood} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="font-pixel text-[9px] text-mint mb-1">NIX</div>
        <p className="leading-snug text-[17px] relative">
          {/* Invisible full text reserves the final height so the box doesn't jump. */}
          <span className="invisible">
            <RichText text={text} />
          </span>
          <span className="absolute inset-0">
            <RichText text={text} upto={visible} />
            {typing && <span className="blink">▌</span>}
          </span>
        </p>
      </div>
    </div>
  )
}
