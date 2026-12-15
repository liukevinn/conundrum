import { useEffect, useState } from 'react'
import { fmt } from '../engine/mechanics/common'
import { crowdSizeFor } from '../state/progress'
import { getState } from '../state/store'

/** "● LIVE 3,412 locked in": ramps with the clock; past days show the final count. */
export function LiveCounter({ day }: { day: number }) {
  const [n, setN] = useState(() => crowdSizeFor(getState(), day))
  useEffect(() => {
    const id = setInterval(() => setN(crowdSizeFor(getState(), day)), 5000)
    return () => clearInterval(id)
  }, [day])
  const final = n >= 5000
  return (
    <div className="font-pixel text-[9px] flex items-center gap-2 text-parchment/80">
      <span className={final ? 'text-parchment/50' : 'text-rose blink'}>●</span>
      <span>
        {final ? 'FINAL' : 'LIVE'} {fmt(n)} <span className="text-parchment/50">IN</span>
      </span>
    </div>
  )
}
