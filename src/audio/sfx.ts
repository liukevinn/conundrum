/** Synthesized sound effects (Web Audio). No audio files. Respects the global mute flag. */

let ctx: AudioContext | null = null
let master: GainNode | null = null
let muted = false

export const setMuted = (m: boolean) => {
  muted = m
}

function ac(): AudioContext | null {
  if (muted || typeof window === 'undefined') return null
  try {
    if (!ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      ctx = new AC()
      master = ctx.createGain()
      master.gain.value = 0.35
      master.connect(ctx.destination)
    }
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch {
    return null
  }
}

interface ToneOpts {
  freq: number
  to?: number
  dur: number
  type?: OscillatorType
  vol?: number
  at?: number
  attack?: number
}

function tone({ freq, to, dur, type = 'square', vol = 0.2, at = 0, attack = 0.005 }: ToneOpts) {
  const c = ac()
  if (!c || !master) return
  const t = c.currentTime + at
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, t)
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur)
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(vol, t + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(master)
  o.start(t)
  o.stop(t + dur + 0.02)
}

function noise(dur: number, vol: number, cutoff = 1200, at = 0) {
  const c = ac()
  if (!c || !master) return
  const t = c.currentTime + at
  const buf = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length)
  const src = c.createBufferSource()
  src.buffer = buf
  const f = c.createBiquadFilter()
  f.type = 'lowpass'
  f.frequency.value = cutoff
  const g = c.createGain()
  g.gain.value = vol
  src.connect(f).connect(g).connect(master)
  src.start(t)
}

/** Semitone offset → Hz, from A4. */
const hz = (semi: number) => 440 * Math.pow(2, semi / 12)
const PENTA = [0, 2, 4, 7, 9]

export const sfx = {
  /** Tap / select. */
  blip: (pitch = 0) => tone({ freq: hz(7 + pitch), dur: 0.07, vol: 0.12 }),
  /** Slider tick: very quiet click. */
  tick: () => tone({ freq: 2400, dur: 0.012, type: 'triangle', vol: 0.05 }),
  /** Low "thunk": sine drop plus a noise burst. */
  thunk: () => {
    tone({ freq: 160, to: 42, dur: 0.32, type: 'sine', vol: 0.55 })
    noise(0.12, 0.35, 900)
  },
  /** Stamp: the button slamming to LOCKED. */
  stamp: () => noise(0.05, 0.25, 3000),
  /** Rising arpeggio, one note per bar. */
  arp: (i: number, n: number) => {
    const step = Math.round((i / Math.max(1, n - 1)) * 14)
    const semi = -9 + 12 * Math.floor(step / 5) + PENTA[step % 5]
    tone({ freq: hz(semi), dur: 0.08, type: 'triangle', vol: 0.09 })
  },
  /** Percentile count-up tick. */
  count: () => tone({ freq: 1800, dur: 0.015, type: 'square', vol: 0.04 }),
  /** Marker landing. */
  drop: () => tone({ freq: 900, to: 300, dur: 0.12, type: 'square', vol: 0.1 }),
  /** Four-note triumphant fanfare. */
  fanfare: () => {
    const notes = [3, 7, 10, 15]
    notes.forEach((s, i) => tone({ freq: hz(s), dur: i === 3 ? 0.55 : 0.14, at: i * 0.13, vol: 0.16 }))
    tone({ freq: hz(-9), dur: 0.7, at: 0.39, type: 'triangle', vol: 0.12 })
  },
  /** Descending "womp womp". */
  womp: () => {
    tone({ freq: hz(-12), to: hz(-14), dur: 0.35, type: 'sawtooth', vol: 0.1 })
    tone({ freq: hz(-15), to: hz(-22), dur: 0.7, at: 0.4, type: 'sawtooth', vol: 0.1 })
  },
  /** Dialogue character blip, pitched slightly by mood. */
  talk: (mood: 'smug' | 'happy' | 'sad' = 'smug') => {
    const base = mood === 'happy' ? 10 : mood === 'sad' ? -2 : 4
    tone({ freq: hz(base + Math.floor(Math.random() * 3)), dur: 0.03, type: 'triangle', vol: 0.06 })
  },
}
