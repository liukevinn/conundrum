/**
 * The 30-day schedule, transcribed from docs/PUZZLES.md.
 * Puzzles whose mechanic has an engine carry full data (params + hand-tuned crowd weights) and are playable.
 * The rest are stubs shown as "coming soon".
 */
import type { AnyPuzzle, ChoicePuzzle, M18Puzzle, M5Puzzle, M9Puzzle, Option, Puzzle, Role, StubPuzzle } from '../engine/types'
import { isPlayable } from '../engine/types'

type Slot = 0 | 1 | 2
const role = (i: Slot): Role => (i === 0 ? 'headline' : 'quick')

const o = (label: string, emoji?: string): Option => ({ label, emoji })
const nums = (xs: (number | string)[]) => xs.map((x) => o(String(x)))

const stub = (day: number, index: Slot, mechanic: string, title: string, prompt: string): StubPuzzle => ({
  day, index, role: role(index), mechanic, title, prompt, stub: true,
})

const m1 = (day: number, index: Slot, title: string, a: number, b: number, prompt: string, tease?: string): Puzzle => ({
  day, index, role: role(index), mechanic: 'M1', title, a, b, prompt, tease,
})
const m3 = (day: number, index: Slot, title: string, n: number, prompt: string, tease?: string): Puzzle => ({
  day, index, role: role(index), mechanic: 'M3', title, n, prompt, tease,
})
const m8 = (day: number, index: Slot, title: string, fields: number, prompt: string, fieldValues?: number[]): Puzzle => ({
  day, index, role: role(index), mechanic: 'M8', title, soldiers: 100, fields, prompt, fieldValues,
})
const m7 = (day: number, index: Slot, title: string, grid: number, prompt: string): Puzzle => ({
  day, index, role: role(index), mechanic: 'M7', title, grid, prompt,
})
const choice = (
  mechanic: 'M6' | 'M16', day: number, index: Slot, prompt: string, options: Option[], crowdWeights: number[], tease?: string,
): ChoicePuzzle => ({
  day, index, role: role(index), mechanic, title: mechanic === 'M6' ? 'Rarest Pick' : 'Meet Me', prompt, options, crowdWeights, tease,
})
const rps = (day: number, index: Slot, payouts: [number, number, number], crowdWeights: [number, number, number]): M9Puzzle => ({
  day, index, role: role(index), mechanic: 'M9', title: 'RPS+', payouts, crowdWeights,
  prompt: `Rock wins pay ${payouts[0]}, Paper ${payouts[1]}, Scissors ${payouts[2]}. Ties and losses pay nothing.`,
})
const room = (day: number, index: Slot, question: string, crowdYes: number): M18Puzzle => ({
  day, index, role: role(index), mechanic: 'M18', title: 'Read the Room', question, crowdYes,
  prompt: `${question} Answer, then predict the % who say yes.`,
})
const bar = (day: number, index: Slot, a: Option, b: Option, crowdWeights: [number, number]): M5Puzzle => ({
  day, index, role: role(index), mechanic: 'M5', title: 'The Bar', options: [a, b], crowdWeights,
  prompt: `${a.label} ${a.emoji ?? ''} or ${b.label} ${b.emoji ?? ''}? Only the smaller side scores. Then predict the % picking ${a.label}.`.replace(/\s+/g, ' '),
})

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')
const LETTER_W = LETTERS.map((l) => ({ A: 28, Z: 8, X: 6, Q: 4, K: 4, J: 3, M: 4, S: 4, C: 3 } as Record<string, number>)[l] ?? 1.6)

export const SCHEDULE: AnyPuzzle[][] = [
  // ---- Week 1: Warm-Up --------------------------------------------------
  [
    m1(1, 0, 'Two-Thirds', 2 / 3, 0, 'Pick 0–100. Closest to two-thirds of the average wins.', 'Most mortals pick 50. Are you most mortals?'),
    choice('M16', 1, 1, 'Pick the fruit a stranger will pick.', [o('Apple', '🍎'), o('Banana', '🍌'), o('Grapes', '🍇'), o('Strawberry', '🍓'), o('Orange', '🍊'), o('Watermelon', '🍉')], [38, 14, 10, 20, 8, 10]),
    rps(1, 2, [3, 2, 1], [45, 33, 22]),
  ],
  [
    m3(2, 0, 'Lowest Unique', 100, 'Pick 1–100. The lowest number nobody else picks wins.', 'Everyone wants to be small. Nobody wants to be alone.'),
    room(2, 1, 'Is a hot dog a sandwich?', 0.36),
    bar(2, 2, o('Beach', '🏖️'), o('Mountains', '🏔️'), [56, 44]),
  ],
  [
    m8(3, 0, 'Blotto', 3, 'Split 100 soldiers across 3 battlefields. Win 2 to win. You fight every other army.'),
    choice('M16', 3, 1, 'Pick a number 1–10 that a stranger will also pick.', nums([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]), [4, 4, 12, 4, 10, 3, 38, 5, 3, 17]),
    choice('M6', 3, 2, 'Pick the rarest animal.', [o('Dog', '🐶'), o('Cat', '🐱'), o('Fox', '🦊'), o('Frog', '🐸'), o('Octopus', '🐙'), o('Unicorn', '🦄')], [10, 10, 20, 17, 25, 18], 'Everyone thinks they are the only one who picked the weird one.'),
  ],
  [
    stub(4, 0, 'M15', "Traveler's Dilemma", 'Claim 2–100. You both get the lower claim; the lower claimant gets +2, the higher −2.'),
    stub(4, 1, 'M17', 'Stag Hunt', 'Rabbit = 3, guaranteed. Stag = 10 if 60%+ hunt stag.'),
    room(4, 2, 'Do you reply to texts within 5 minutes?', 0.42),
  ],
  [
    m7(5, 0, 'Hide & Seek', 8, '8×8 grid. Hide where nobody looks; search where everybody hides.'),
    stub(5, 1, 'M2', 'One Step Ahead', 'Pick 1–10. You win if yours is exactly one more than the most popular pick.'),
    rps(5, 2, [1, 3, 2], [22, 46, 32]),
  ],
  [
    stub(6, 0, 'M10', 'The Lake', 'Take 0–10 fish. If the crowd averages over 5, the lake collapses.'),
    stub(6, 1, 'M4', 'Second Place', 'Pick the 2nd most popular topping.'),
    bar(6, 2, o('Cats', '🐈'), o('Dogs', '🐕'), [41, 59]),
  ],
  [
    stub(7, 0, 'M12', 'Bank Run', 'The pot grows each hour. It collapses once 40% have cashed out. Pick your hour.'),
    choice('M16', 7, 1, 'Meet a stranger in Times Square. Pick the time.', [o('9am'), o('Noon'), o('3pm'), o('6pm'), o('9pm'), o('Midnight')], [8, 46, 7, 12, 6, 21]),
    room(7, 2, 'Have you eaten cereal for dinner this month?', 0.44),
  ],
  // ---- Week 2: Be Different ---------------------------------------------
  [
    m1(8, 0, 'Half', 1 / 2, 0, 'Pick 0–100. Closest to half the average wins.'),
    choice('M6', 8, 1, 'Pick the rarest color.', [o('Red', '🟥'), o('Orange', '🟧'), o('Yellow', '🟨'), o('Green', '🟩'), o('Blue', '🟦'), o('Purple', '🟪'), o('Pink', '🩷'), o('Black', '⬛')], [10, 14, 13, 14, 8, 15, 12, 14]),
    room(8, 2, 'Do you sleep with socks on?', 0.3),
  ],
  [
    stub(9, 0, 'M3-H', 'Highest Unique', 'Pick 1–50. The highest number nobody else picks wins.'),
    stub(9, 1, 'M2', 'One Step Ahead', 'Pick 1–10.'),
    stub(9, 2, 'M17', 'Stag Hunt', 'Stag needs 50%+.'),
  ],
  [
    stub(10, 0, 'M11', 'Split the 100', "Offer a stranger part of 100, and set the minimum you'd accept."),
    bar(10, 1, o('Morning person', '☀️'), o('Night owl', '🌙'), [38, 62]),
    choice('M16', 10, 2, 'Pick a letter A–Z a stranger will also pick.', LETTERS.map((l) => o(l)), LETTER_W),
  ],
  [
    m7(11, 0, 'Hide & Seek XL', 10, '10×10 grid. Bigger board, same rules.'),
    rps(11, 1, [2, 2, 1], [40, 38, 22]),
    room(11, 2, 'Have you ever pretended to be on a phone call to avoid someone?', 0.62),
  ],
  [
    stub(12, 0, 'M1-F', 'Far Out', 'Pick 0–100. Farthest from the average wins.'),
    stub(12, 1, 'M4', 'Second Place', 'Pick the 2nd most-used app.'),
    stub(12, 2, 'M19', 'Penalty Kick', 'Kick L/C/R, then dive L/C/R.'),
  ],
  [
    stub(13, 0, 'M13', 'Sealed Bid', 'Bid 0–100 for a prize worth 100.'),
    choice('M6', 13, 1, 'Pick the rarest superpower.', [o('Flight', '🕊️'), o('Invisibility', '👻'), o('Teleport', '🌀'), o('Time travel', '⏳'), o('Mind reading', '🧠')], [30, 15, 22, 20, 13]),
    room(13, 2, 'Is cereal a soup?', 0.14),
  ],
  [
    m3(14, 0, 'Lowest Unique XL', 1000, 'Pick 1–1,000. The lowest number nobody else picks wins.'),
    stub(14, 1, 'M2', 'One Step Ahead', 'Pick 1–20.'),
    bar(14, 2, o('Morning shower', '🌅'), o('Night shower', '🌃'), [47, 53]),
  ],
  // ---- Week 3: Battles & Bids -------------------------------------------
  [
    m8(15, 0, 'Blotto ×5', 5, 'Split 100 soldiers across 5 battlefields. Win 3 to win.'),
    m1(15, 1, 'Three-Quarters', 3 / 4, 0, 'Pick 0–100. Closest to three-quarters of the average wins.'),
    choice('M16', 15, 2, 'Pick a color a stranger will also pick.', [o('Red', '🟥'), o('Blue', '🟦'), o('Green', '🟩'), o('Yellow', '🟨'), o('Purple', '🟪'), o('Black', '⬛'), o('Orange', '🟧')], [22, 40, 12, 8, 7, 6, 5]),
  ],
  [
    stub(16, 0, 'M14', 'Price War', 'Set a price 1–100. The cheaper seller wins each customer.'),
    stub(16, 1, 'M17', 'Stag Hunt', 'Stag needs 70%+.'),
    room(16, 2, 'Do you know your blood type?', 0.45),
  ],
  [
    stub(17, 0, 'M15', "Traveler's Dilemma", 'Same as Day 4, but the bonus and penalty are now 10.'),
    choice('M6', 17, 1, 'Pick the rarest planet.', nums(['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune']), [10, 10, 20, 14, 18, 14, 14]),
    bar(17, 2, o('Window', '🪟'), o('Aisle', '🚶'), [64, 36]),
  ],
  [
    m8(18, 0, 'Weighted Blotto', 5, 'Fields are worth 1–5 points. Capture more than 7.5 to win.', [1, 2, 3, 4, 5]),
    stub(18, 1, 'M19', 'Penalty Kick', 'Kick L/C/R, then dive L/C/R.'),
    room(18, 2, 'Have you ever re-gifted something?', 0.55),
  ],
  [
    stub(19, 0, 'M12', 'Bank Run', 'Collapses once just 25% have cashed out.'),
    stub(19, 1, 'M4', 'Second Place', 'Pick the 2nd most popular season.'),
    rps(19, 2, [3, 1, 2], [44, 20, 36]),
  ],
  [
    stub(20, 0, 'M13', 'Sealed Bid', 'The prize is worth only 60. Overbid and you lose points.'),
    stub(20, 1, 'M2', 'One Step Ahead', 'Pick 1–10.'),
    choice('M16', 20, 2, 'Pick a day of the week a stranger will also pick.', nums(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']), [8, 5, 10, 5, 25, 32, 15]),
  ],
  [
    stub(21, 0, 'M7×3', 'Hide & Seek, three searches', 'You get 3 searches today.'),
    bar(21, 1, o('Pancakes', '🥞'), o('Waffles', '🧇'), [55, 45]),
    room(21, 2, 'Do you make your bed every morning?', 0.48),
  ],
  // ---- Week 4: Greed & Trust --------------------------------------------
  [
    m1(22, 0, 'Two-Thirds +20', 2 / 3, 20, 'Pick 0–100. Closest to two-thirds of the average plus 20 wins.'),
    stub(22, 1, 'M17', 'Stag Hunt', 'Stag needs 40%+.'),
    choice('M6', 22, 2, 'Pick the rarest card suit.', [o('Spades', '♠️'), o('Hearts', '♥️'), o('Diamonds', '♦️'), o('Clubs', '♣️')], [30, 32, 20, 18]),
  ],
  [
    stub(23, 0, 'M10', 'The Lake, drought', 'The lake now collapses if the average exceeds 3.'),
    room(23, 1, 'Would you rather be famous than rich?', 0.18),
    choice('M16', 23, 2, 'Pick a US city a stranger will also pick.', [o('New York', '🗽'), o('Los Angeles', '🌴'), o('Chicago', '🌬️'), o('Las Vegas', '🎰'), o('San Francisco', '🌉'), o('Miami', '🏝️')], [55, 15, 10, 8, 5, 7]),
  ],
  [
    stub(24, 0, 'M15', "Traveler's Dilemma", 'Bonus and penalty are now 30.'),
    stub(24, 1, 'M19', 'Penalty Kick', 'Kick L/C/R, then dive L/C/R.'),
    bar(24, 2, o('Text', '💬'), o('Call', '📞'), [78, 22]),
  ],
  [
    m3(25, 0, 'Lowest Unique, rematch', 100, 'Pick 1–100. Same as Day 2. Did the crowd learn?'),
    rps(25, 1, [3, 2, 1], [38, 38, 24]),
    room(25, 2, 'Do you check your phone within 5 minutes of waking up?', 0.8),
  ],
  [
    stub(26, 0, 'M12', 'Bank Run', 'Collapses once 60% have cashed out.'),
    stub(26, 1, 'M4', 'Second Place', 'Pick the 2nd most popular sport.'),
    room(26, 2, 'Have you ever cried at a movie in a theater?', 0.38),
  ],
  [
    stub(27, 0, 'M11', 'Split the 100, rematch', 'Same as Day 10.'),
    stub(27, 1, 'M2', 'One Step Ahead', 'Pick 1–15.'),
    stub(27, 2, 'M17', 'Stag Hunt', 'Rematch of Day 4.'),
  ],
  [
    stub(28, 0, 'M14', 'Price War, high floor', 'Prices must be 50–100. The cheaper seller wins each customer.'),
    choice('M6', 28, 1, 'Pick the rarest number.', nums([3, 7, 13, 21, 42, 69, 100]), [10, 20, 12, 8, 18, 20, 12]),
    choice('M16', 28, 2, 'Pick an emoji a stranger will also pick.', [o('Laughing', '😂'), o('Heart', '❤️'), o('Fire', '🔥'), o('Thumbs up', '👍'), o('Crying', '😭'), o('Skull', '💀')], [35, 20, 12, 10, 13, 10]),
  ],
  [
    m8(29, 0, 'Blotto ×4', 4, '4 battlefields. Win 3 to win. A 2–2 split is a tie.'),
    room(29, 1, "Do you think you're above-average at this game?", 0.7),
    bar(29, 2, o('Sweet', '🍬'), o('Salty', '🥨'), [45, 55]),
  ],
  [
    m1(30, 0, 'Two-Thirds, rematch', 2 / 3, 0, 'Pick 0–100. Closest to two-thirds of the average wins. Same as Day 1.'),
    m3(30, 1, 'Lowest Unique Mini', 20, 'Pick 1–20. The lowest number nobody else picks wins.'),
    room(30, 2, 'Did your Conundrum rating go up this month?', 0.55),
  ],
]

export const TOTAL_DAYS = SCHEDULE.length

export const puzzlesForDay = (day: number): AnyPuzzle[] => SCHEDULE[day - 1] ?? []

export const playablePuzzles = (day: number): Puzzle[] => puzzlesForDay(day).filter(isPlayable)

export const getPuzzle = (day: number, index: number): AnyPuzzle | undefined => puzzlesForDay(day)[index]
