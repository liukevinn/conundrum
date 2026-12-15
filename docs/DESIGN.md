# Conundrum: Design and Vibe

**Target feeling:** a retro arcade cabinet that dares you to be clever. It should be playful, chunky and loud with feedback. Every tap should feel like something happened. The reference energy is the daily browser games people love for their 8-bit charm, sound effects and animation, but every asset here is original.

## World
Conundrum takes place in **the Labyrinth**, a pixel-art maze lit by torches. Each day's puzzles are posed by **Nix the Sphinx**, a small, smug, original pixel-art sphinx mascot (cat body, wings, tiny crown). Nix speaks in short, teasing dialogue boxes:
- "Most mortals pick 50. Are you most mortals?"
- "Two levels deep. Respectable. Not legendary."
- "You outwitted 3,912 minds. Nix is… mildly impressed."
- (bottom 25%) "The crowd saw you coming from a mile away."

Progress is framed as **going deeper into the Labyrinth**. The rating tiers are chambers: Pawn → Trickster → Schemer → Mastermind → Enigma.

## Palette
| Token | Hex | Use |
|---|---|---|
| `night` | `#14102A` | Page background |
| `stone` | `#231C45` | Panels and cards |
| `brick` | `#3A2F6B` | Borders and inactive tiles |
| `torch` | `#F5C542` | Primary accent, your marker, Lock In |
| `mint` | `#3EE6C8` | Good results, friend markers |
| `rose` | `#FF5C8A` | Bad results, warnings |
| `parchment` | `#F3EEFE` | Text |

Add a subtle pixel-dither texture and a slow torch-flicker glow on the header.

## Type
- **Press Start 2P:** logo, headings, big numbers (percentiles, counters).
- **Pixelify Sans:** body copy, prompts, dialogue.
- Numbers always use tabular figures and count up.

## Components
- **PixelButton:** a 4px hard-edged border, a 4px drop shadow that collapses when pressed (the button visibly "pushes in"), and a click blip.
- **Option tiles:** large emoji with a label. Selected = torch border plus a bounce.
- **Slider:** a chunky pixel track with a big draggable gem. The value shows in Press Start 2P above the thumb, with a soft tick per integer while dragging.
- **Histogram:** pixel bars on a stone panel. Your bar is torch-colored with a ▼ marker, friend bars have mint avatar dots, and the axis labels are pixel font.
- **Heatmap (M7):** grid cells from stone (cold) to torch (hot), with 🙈 and 🔦 markers.
- **Dialogue box:** Nix's portrait on the left, with text typing out at about 40 chars/sec and a soft blip per character.
- **Mind Card:** a trading-card frame. A tier-colored border, archetype title, pixel radar chart, streak flame and a holo shimmer for Mastermind and up.

## Motion
- Screen transitions: a quick slide plus a pixel wipe.
- Lock In: the stamp effect plus a 120ms screen shake.
- Bars grow in sequence; the marker drops with an overshoot bounce.
- Confetti: square pixel particles in torch, mint and rose.
- Honor `prefers-reduced-motion`: crossfades only, no shake or confetti.

## Sound (Web Audio synth)
| Event | Sound |
|---|---|
| Tap / select | Short square-wave blip |
| Slider tick | Very quiet click |
| Lock In | Low "thunk" (sine drop plus noise burst) |
| Histogram bars | Rising arpeggio, one note per bar |
| Percentile count-up | Fast ticking that slows at the end |
| Top 10% | 4-note triumphant fanfare |
| Bottom 25% | Descending "womp womp" |
| Dialogue | Soft blip per character, slightly pitched per mood |

Include a persistent mute toggle (a speaker icon in the header) that is respected everywhere.

## Screens
1. **Home:** the logo, Nix greeting, today's 3 puzzle cards (locked or done, with result square), streak, tier chip and a countdown to reset.
2. **Puzzle:** Nix poses the prompt in a dialogue box, then the input, then a big **LOCK IN** button.
3. **Reveal:** the full sequence from CLAUDE.md, then a **Next** button.
4. **Summary:** daily score, "Outwitted X minds", result squares, **Copy share card**, and a friend standings preview.
5. **Profile:** the Mind Card, rating history sparkline, and trait breakdown.
6. **Friends:** today's ranking against 5 friends, with each friend's picks shown only for puzzles you've played.

## Originality
Don't use any existing game's name, logo, mascot, sprites, sounds or exact copy. Nix, the Labyrinth and all art and sound are original to Conundrum.
