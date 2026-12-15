# Conundrum: MVP Build Brief

You are building a **lightweight, playable MVP** of *Conundrum*, a daily game where players try to outwit the rest of the population with game-theory brain teasers. The goal is to **see and feel how the game plays**, not to ship production infrastructure.

Read these before writing code:
- `docs/GAME.md`: the concept, daily loop, scoring, ratings and traits
- `docs/PUZZLES.md`: the mechanic library (rules and scoring formulas) and the 30-day schedule
- `docs/DESIGN.md`: the visual and audio vibe (retro, playful, juicy)

When the docs and this file disagree, **this file wins**.

---

## Scope

### Build
1. **Days 1–3 fully playable** (9 puzzles, 8 mechanics: M1, M16, M9, M3, M18, M5, M8, M6).
2. **Stretch:** Day 5's Hide & Seek (M7). The heatmap reveal is a showcase moment.
3. **Screens:** Home → Puzzle → Lock-in Reveal → Day Summary, plus a Profile (Mind Card) and a Friends leaderboard.
4. **Synthetic crowd**, so histograms look real without a backend (see below).
5. **A dev menu** (tap the logo 5×): pick a day 1–30 (days 4–30 show their puzzle list as "coming soon" unless the mechanics exist), reset progress, toggle sound.

### Do not build
- Accounts, a backend, a real multiplayer sync, push notifications, payments, teams, iMessage, widgets or native iOS.
- Days 4–30 mechanics, unless Days 1–3 and M7 are done and polished.

---

## Stack
- **Vite + React + TypeScript**, mobile-first (design at a 390px width; it must still look fine on desktop, centered in a phone-width column).
- **Tailwind CSS** for styling. **Framer Motion** for animation.
- **Vitest** for unit tests of scoring and crowd generation.
- No backend. Persist player state in `localStorage` (wrap reads and writes in try/catch).
- Audio is synthesized with the **Web Audio API**. No audio files.
- Fonts from Google Fonts (OFL): **Press Start 2P** for headings and numbers, **Pixelify Sans** for body text.

### Commands (set these up)
- `npm run dev` · `npm run build` · `npm run test` · `npm run lint`

### Suggested structure
```
src/
  data/puzzles.ts        # Days 1–3 (+5) as typed data, transcribed from docs/PUZZLES.md
  engine/mechanics/      # one file per mechanic: input type, scoring, lock-in read
  engine/crowd.ts        # seeded synthetic crowd generators
  engine/score.ts        # percentiles, daily score, rating, traits
  engine/rng.ts          # seeded PRNG (e.g. mulberry32), seeded by `day-puzzleIndex`
  state/                 # localStorage-backed store
  components/            # Histogram, Heatmap, PixelButton, MindCard, ShareCard, Sphinx...
  screens/               # Home, Puzzle, Reveal, Summary, Profile, Friends
  audio/sfx.ts           # Web Audio synth effects
```

---

## Mechanics in scope

The full formulas are in `docs/PUZZLES.md` → Mechanic Library. Each mechanic module must export:
- `input`: which input component to render
- `score(pick, crowd) → raw`
- `percentile(pick, crowd) → 0–100`, where higher is always better and ties share the percentile
- `lockInRead(pick, crowd) → string`, the instant one-liner
- `trait`: the card trait it feeds

| Mechanic | Input component |
|---|---|
| **M1** Fraction of Average | Big chunky slider 0–100 with a pixel number readout, plus −/+ nudge buttons |
| **M3** Lowest Unique | Number pad (1–N) |
| **M5** The Bar | Two big option tiles, then a % prediction slider |
| **M6** Rarest Pick / **M16** Meet Me | Grid of option tiles (emoji + label) |
| **M8** Blotto | Fields as castles, each with −/+ steppers and a soldier counter. Lock-in is disabled until all soldiers are placed |
| **M9** RPS+ | Three tiles showing their payouts |
| **M18** Read the Room | Yes/No tiles, then a % prediction slider |
| **M7** Hide & Seek (stretch) | Tap a grid twice: first to hide (🙈), then to search (🔦) |

---

## Synthetic crowd

Generate **5,000 simulated players** per puzzle with a PRNG seeded by `day-puzzleIndex`, so every reload gives the same crowd. Add the player's own pick into the crowd before scoring. The models should produce realistic, interesting histograms:

- **M1 (a, b):** a mix of thinking levels. 20% uniform 0–100; 25% Level 1; 25% Level 2; 15% Level 3; 10% the equilibrium answer b/(1−a); 5% picking 100 (trolls). Level k = a·L(k−1) + b with L0 = 50. Add Gaussian noise (σ ≈ 4) to each level, then clamp and round.
- **M3 (N):** 45% skewed low (an exponential with mean ≈ N/6, never 1–2 more than rarely); 30% uniform 1–N; 25% "clever" spikes at 7, 13, 17, 23, 37, 42, 69.
- **M5 / M6 / M9 / M16:** each puzzle in `puzzles.ts` carries hand-tuned `crowdWeights` per option. Sample from them with a little per-player noise.
- **M18 / M5 predictions:** each puzzle carries `crowdYes` (the true share). Crowd answers are Bernoulli(crowdYes). Crowd predictions are Normal(crowdYes + bias, 15), clamped 0–100, where the bias drifts toward 50.
- **M8 Blotto:** 30% even splits; 40% concentrate on K−1 fields (e.g. 50/50/0, 45/45/10); 20% random Dirichlet; 10% one heavy field (80/10/10). Shuffle field order per player. All integers, summing exactly to S.
- **M7:** hide weights favor non-salient interior cells (not the exact center, not corners); seek weights = 0.7 × hide weights + noise.

**"Live" feel:** show a crowd counter that ramps with the time of day (e.g. `locked in so far = 5000 × fraction of the day elapsed`, minimum 800). Scoring and percentiles use the crowd up to that size.

**Friends:** 5 fake friends (Ava, Ben, Chloe, Dev, Eli) with seeded picks from the same models. They appear on the Friends leaderboard and in the reveal ("Ben picked 22").

---

## Scoring, rating and traits

- Daily score = headline percentile × 0.5 + each quick percentile × 0.25.
- **Rating** = a 7-day exponential moving average of daily scores. Tiers: **Pawn** (<40), **Trickster** (40–55), **Schemer** (55–70), **Mastermind** (70–85), **Enigma** (85+).
- **Traits** (Depth, Contrarian, Strategy, Greed, Trust, Risk, Conformity) = the average percentile on puzzles tagged with that trait. Show a pixel radar chart; empty traits are greyed out with "?".
- **Archetype** = top trait: Depth → *The Oracle*, Contrarian → *The Rebel*, Strategy → *The General*, Greed → *The Shark*, Trust → *The Saint*, Risk → *The Daredevil*, Conformity → *The Mind Reader*.
- **Streak:** consecutive days completed.

---

## The key moment: lock-in reveal

This is where the game lives or dies. On **Lock In**:
1. A heavy "thunk" sound and a slight screen shake. The button stamps to "LOCKED".
2. The histogram builds bar by bar (about 1.2s total), with a rising blip per bar.
3. Your marker drops onto your bar with a bounce, plus fake-friend markers in small pixel avatars.
4. The percentile counts up from 0 ("You outwitted **3,912** minds").
5. The lock-in read types out like a dialogue box from the Sphinx mascot ("Picking 22 means you think **2 levels deep**.").
6. Top 10%: a fanfare and pixel confetti. Bottom 25%: a deflating "womp" and a cheeky Sphinx line. Respect `prefers-reduced-motion`.

---

## Share card (spoiler-free)
Copy-to-clipboard text. Never include picks or the histogram:
```
CONUNDRUM #1 🧩
🟩🟨🟥  Top 13%
Outwitted 4,351 minds
🔥 3-day streak
```
Squares per puzzle: 🟩 top third, 🟨 middle, 🟥 bottom.

---

## Done means
- [ ] Days 1–3 are playable start to finish on a 390px viewport, with no console errors.
- [ ] Every in-scope mechanic has Vitest tests for scoring, percentile (including ties) and the lock-in read.
- [ ] Crowd generation is deterministic per seed (tested).
- [ ] The reveal sequence plays exactly as described, with sound and a mute toggle.
- [ ] The Profile shows tier, rating, streak, radar, archetype and a Mind Card.
- [ ] The Friends leaderboard ranks you against the 5 fake friends for the day.
- [ ] The dev menu works (day picker, reset, sound).
- [ ] `npm run build` succeeds. Deploys cleanly to Vercel as a static site.

## Working style
- Build in this order: engine and tests → one mechanic end to end (M1) with the full reveal → the remaining mechanics → Profile, Friends and share card → polish.
- Keep game logic pure and UI-free in `engine/`.
- After the M1 slice works, check it in a mobile viewport before building the rest. The vibe should be nailed on one puzzle first.
- Use only the original art, sounds and copy described in `docs/DESIGN.md`. Don't borrow any other game's name, logo, mascot, art or sounds.
