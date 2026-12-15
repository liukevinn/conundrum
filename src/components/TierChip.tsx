import type { Tier } from '../engine/score'

export const TIER_COLOR: Record<Tier, string> = {
  Pawn: '#9C93C9',
  Trickster: '#3EE6C8',
  Schemer: '#7FB2FF',
  Mastermind: '#F5C542',
  Enigma: '#FF5C8A',
}

export function TierChip({ tier, rating }: { tier: Tier; rating?: number }) {
  return (
    <div
      className="font-pixel text-[9px] px-2 py-1 border-4 bg-night inline-flex items-center gap-2"
      style={{ borderColor: TIER_COLOR[tier], color: TIER_COLOR[tier] }}
    >
      {tier.toUpperCase()}
      {rating !== undefined && rating > 0 && <span className="text-parchment/70">{Math.round(rating)}</span>}
    </div>
  )
}
