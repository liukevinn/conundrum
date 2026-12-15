import { motion } from 'framer-motion'
import { useMemo, useState } from 'react'
import { sfx } from '../audio/sfx'
import { DialogueBox } from '../components/DialogueBox'
import { PixelButton } from '../components/PixelButton'
import { fmt } from '../engine/mechanics/common'
import { shareCard, square, topPercent } from '../engine/score'
import { useNav } from '../nav'
import { daySummary, profile } from '../state/progress'
import { useStore } from '../state/store'
import { FriendStandings } from './Friends'

export function Summary({ day }: { day: number }) {
  const go = useNav()
  const state = useStore((s) => s)
  const sum = useMemo(() => daySummary(state, day), [state, day])
  const prof = useMemo(() => profile(state), [state])
  const [copied, setCopied] = useState(false)

  if (!sum) {
    return (
      <div className="flex flex-col gap-4">
        <DialogueBox text="Finish all of today's riddles first. Nix doesn't grade half-answers." />
        <PixelButton onClick={() => go({ name: 'home' })}>HOME</PixelButton>
      </div>
    )
  }

  const text = shareCard({ day, percentiles: sum.percentiles, score: sum.score, outwitted: sum.outwitted, streak: prof.streak })
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      // Clipboard can be blocked (e.g. insecure context); fall back to a hidden textarea.
      const ta = document.createElement('textarea')
      ta.value = text
      document.body.appendChild(ta)
      ta.select()
      try {
        document.execCommand('copy')
      } catch {
        /* ignore */
      }
      ta.remove()
    }
    sfx.blip(12)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  const line =
    sum.score >= 85 ? 'An Enigma-grade day. Suspicious.' : sum.score >= 55 ? 'Respectable. Not legendary.' : sum.score >= 40 ? 'The crowd nearly read you. Nearly.' : 'The crowd saw you coming from a mile away.'

  return (
    <div className="flex flex-col gap-4 pb-8">
      <div className="font-pixel text-[9px] text-mint">DAY {day} · SUMMARY</div>

      <div className="pixel-panel p-5 text-center">
        <div className="font-pixel text-[9px] text-parchment/60 mb-3">DAILY SCORE</div>
        <motion.div
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 400, damping: 14 }}
          className="font-pixel text-5xl text-torch drop-shadow-[4px_4px_0_var(--color-ink)]"
        >
          {Math.round(sum.score)}
        </motion.div>
        <div className="font-pixel text-[11px] mt-4 text-mint">TOP {topPercent(sum.score)}%</div>
        <div className="text-2xl mt-3 tracking-[0.3em]">{sum.percentiles.map(square).join('')}</div>
        <div className="mt-3">
          Outwitted <span className="font-pixel text-sm text-torch">{fmt(sum.outwitted)}</span> minds
        </div>
      </div>

      <DialogueBox text={line} />

      <div className="pixel-panel p-3">
        <div className="font-pixel text-[9px] text-parchment/60 mb-2">SHARE CARD (SPOILER-FREE)</div>
        <pre className="bg-night border-4 border-brick p-3 text-[15px] whitespace-pre-wrap font-body leading-relaxed">{text}</pre>
        <PixelButton variant="torch" className="w-full mt-3" onClick={copy}>
          {copied ? 'COPIED! ✔' : 'COPY SHARE CARD'}
        </PixelButton>
      </div>

      <FriendStandings day={day} compact />

      <div className="flex gap-3">
        <PixelButton className="flex-1" onClick={() => go({ name: 'friends' })}>
          FRIENDS
        </PixelButton>
        <PixelButton className="flex-1" onClick={() => go({ name: 'profile' })}>
          MIND CARD
        </PixelButton>
      </div>
    </div>
  )
}
