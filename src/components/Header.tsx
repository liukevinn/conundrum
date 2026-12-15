import { useRef } from 'react'
import { sfx } from '../audio/sfx'
import { actions, useStore } from '../state/store'

/** Logo (tap 5× for the dev menu) and the persistent mute toggle. */
export function Header({ onDevMenu, onLogo }: { onDevMenu: () => void; onLogo: () => void }) {
  const muted = useStore((s) => s.muted)
  const taps = useRef<number[]>([])
  return (
    <header className="flex items-center justify-between py-4">
      <button
        aria-label="Conundrum home"
        className="font-pixel text-[17px] text-torch torch-glow tracking-tight"
        onClick={() => {
          const now = Date.now()
          taps.current = [...taps.current.filter((t) => now - t < 2000), now]
          if (taps.current.length >= 5) {
            taps.current = []
            sfx.blip(12)
            onDevMenu()
          } else onLogo()
        }}
      >
        CONUNDRUM
      </button>
      <button
        aria-label={muted ? 'Unmute sound' : 'Mute sound'}
        aria-pressed={muted}
        onClick={() => {
          actions.setMuted(!muted)
          if (muted) setTimeout(() => sfx.blip(), 0)
        }}
        className="w-11 h-11 border-4 border-brick bg-stone flex items-center justify-center text-lg active:translate-y-0.5"
      >
        {muted ? '🔇' : '🔊'}
      </button>
    </header>
  )
}
