import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { sfx } from '../audio/sfx'

type Variant = 'torch' | 'stone' | 'mint' | 'rose'

const VARIANTS: Record<Variant, string> = {
  torch: 'bg-torch text-ink border-ink',
  stone: 'bg-stone text-parchment border-brick',
  mint: 'bg-mint text-ink border-ink',
  rose: 'bg-rose text-ink border-ink',
}

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: 'sm' | 'md' | 'lg'
  silent?: boolean
  children: ReactNode
}

/** Hard 4px border, 4px drop shadow that collapses on press (the button visibly pushes in), plus a blip. */
export function PixelButton({ variant = 'stone', size = 'md', silent, className = '', onClick, children, ...rest }: Props) {
  const sz = size === 'lg' ? 'px-6 py-4 text-base' : size === 'sm' ? 'px-3 py-2 text-[10px]' : 'px-4 py-3 text-xs'
  return (
    <button
      {...rest}
      onClick={(e) => {
        if (!silent) sfx.blip()
        onClick?.(e)
      }}
      className={`font-pixel uppercase tracking-wide border-4 shadow-[4px_4px_0_0_var(--color-ink)] transition-[transform,box-shadow] duration-75
        enabled:active:translate-x-1 enabled:active:translate-y-1 enabled:active:shadow-none
        disabled:opacity-40 disabled:saturate-50 ${VARIANTS[variant]} ${sz} ${className}`}
    >
      {children}
    </button>
  )
}
