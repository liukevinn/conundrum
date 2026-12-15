# Conundrum: First 30 Days of Puzzles

Working title. Outwit-the-crowd daily puzzles: the right answer depends on what everyone else picks.

---

## How each day works

- **3 puzzles a day:** one **Headline** (50% of the daily score) and two **Quick** puzzles (25% each).
- **Lock in → instant reveal.** The moment you lock in you see:
  - the live histogram (or heatmap) of everyone who has locked in so far, with your pick marked
  - your provisional percentile
  - an instant read on your pick (thinking level, trait, "you're in the 23% who…")
- **Scores stay live until the daily reset**, then finalize. Your percentile shifts as later players lock in.
- **Two crowds per puzzle:** the global crowd and your friend group. Each gets its own percentile and leaderboard.
- **Daily score** = weighted average of puzzle percentiles. Ties share the percentile.
- **Share cards are spoiler-free:** no histogram and no pick values. Because histograms are live, a screenshot would hand later players the answer.

---

## Mechanic Library

Each mechanic is defined once. The schedule below just sets parameters and prompts.

| ID | Mechanic | Rule (player-facing) | Scoring | Lock-in read | Card trait |
|---|---|---|---|---|---|
| **M1** | Fraction of Average | Pick 0–100. Closest to *a × average + b* wins. | Distance \|x − T\|, lower is better. T is clamped to 0–100. | Thinking level: L0 = 50, Lk = a·L(k−1) + b. "22 ≈ Level 2." | Depth |
| **M1-F** | Far Out | Pick 0–100. **Farthest** from the average wins. | Distance \|x − mean\|, higher is better. | "You bet the crowd leans low/high." | Contrarian |
| **M2** | One Step Ahead | Pick 1–N. You win if yours is exactly one more than the most popular pick (N wraps to 1). | Circular distance to mode + 1, lower is better. | "You think the crowd picks ___." | Depth |
| **M3** | Lowest Unique | Pick 1–N. The lowest number nobody else picked wins. | Ranked: unique picks ascending first, then shared picks by crowd size ascending, then value. | "Right now you're unique / shared with ___ people." | Contrarian |
| **M3-H** | Highest Unique | Same, but highest unique wins. | Mirror of M3. | Same | Contrarian |
| **M4** | Second Place | Pick the option you think comes **second** in popularity. | Exactly 2nd = 100, 1st or 3rd = 50, otherwise 0. | "Currently your pick ranks #__." | Depth |
| **M5** | The Bar | Pick A or B, then predict the % picking A. The minority side scores. | (50 − your side's %), higher is better. Tiebreak: prediction error. | "You're on the ___ side, currently ___%." | Contrarian |
| **M6** | Rarest Pick | Pick one of several options. The rarer your pick, the better. | 100 − % who chose your option. | "___% picked the same as you." | Contrarian |
| **M7** | Hide & Seek | On a G×G grid, choose one square to hide in and one to search. | Hide: percentile of (fewest seekers on your square). Seek: percentile of (most hiders on your square). Final = mean. | Live heatmaps for hiders and seekers. | Strategy |
| **M8** | Blotto | Split S soldiers across K battlefields. You fight every other player. | Win a field with more soldiers (a tie = half). Win the matchup with more than half the fields (or field value, if weighted). Score = matchup win rate. | "You beat ___% of armies so far." | Strategy |
| **M9** | RPS+ | Rock, paper or scissors, with uneven payouts. | Expected payout vs the crowd's mix. A win pays your throw's value; tie or loss pays 0. | "The crowd is ___% Rock." | Strategy |
| **M10** | The Lake | Take 0–10 fish. If the crowd takes more than the lake holds, it collapses. | Lake holds: score = fish taken. Collapse: everyone gets 0, ranked by restraint (fewer fish = higher). Capacity = c × players. | "Lake at ___% of capacity." | Greed |
| **M11** | Split the 100 | Offer a stranger X of 100, and set the minimum offer you'd accept. | Proposer: (100 − X) × share of the crowd whose minimum ≤ X. Responder: average of offers ≥ your minimum, × that share. Score = sum. | "Your offer would be accepted by ___%." | Greed / Trust |
| **M12** | Bank Run | Pick a cash-out hour from 1–100. The pot grows each hour until q% of players have cashed out, then it collapses. | Collapse hour t* = the q-th percentile of picks. Score = your hour if ≤ t*, else 0. | "Bank currently collapses at hour ___." | Risk |
| **M13** | Sealed Bid | Bid 0–100 for a prize worth P. You face every other player one on one. | Win (higher bid) = P − bid. Tie = half. Loss = 0. Score = average. | "You'd win ___% of auctions." | Risk |
| **M14** | Price War | Set a price in a range. You face every player one on one, and the cheaper price wins the customer. | Lower price = your price. Tie = half. Higher = 0. Score = average. | "You undercut ___%." | Risk |
| **M15** | Traveler's Dilemma | Claim 2–100. You face every player one on one: both get the lower claim, the lower claimant gets +R, the higher gets −R. | Average payout across matchups. | "Your average payout so far: ___." | Trust |
| **M16** | Meet Me | You and a stranger must pick the same thing. | % of the crowd that picked your option. | "___% are meeting you there." | Conformity |
| **M17** | Stag Hunt | Rabbit = 3 points, guaranteed. Stag = 10 points if at least X% hunt stag, else 0. Then predict % Stag. | Payout. Tiebreak: prediction error. | "Stag currently at ___%." | Trust |
| **M18** | Read the Room | Answer yes or no, then predict the % who say yes. | \|prediction − actual\|, lower is better. | "So far ___% said yes." | Conformity |
| **M19** | Penalty Kick | Kick Left, Center or Right, and dive Left, Center or Right. | Kick: % of keepers not diving your way. Dive: % of kicks your way. Final = mean. | "___% of keepers dove ___." | Strategy |

---

## Schedule

### Week 1: Warm-Up (the classics)

**Day 1**
- **Headline: Two-Thirds** (M1, a = ⅔, b = 0). "Pick 0–100. Closest to two-thirds of the average wins."
- **Quick: Meet Me** (M16). "Pick the fruit a stranger will pick: 🍎 🍌 🍇 🍓 🍊 🍉"
- **Quick: RPS+** (M9, Rock 3 / Paper 2 / Scissors 1). "Rock wins pay 3, Paper 2, Scissors 1."

**Day 2**
- **Headline: Lowest Unique** (M3, N = 100). "Pick 1–100. The lowest number nobody else picks wins."
- **Quick: Read the Room** (M18). "Is a hot dog a sandwich? Predict the % who say yes."
- **Quick: The Bar** (M5). "Beach 🏖️ or Mountains 🏔️? Only the smaller side scores."

**Day 3**
- **Headline: Blotto** (M8, S = 100, K = 3). "Split 100 soldiers across 3 battlefields. Win 2 to win."
- **Quick: Meet Me** (M16). "Pick a number 1–10 that a stranger will also pick."
- **Quick: Rarest Pick** (M6). "Pick the rarest: 🐶 🐱 🦊 🐸 🐙 🦄"

**Day 4**
- **Headline: Traveler's Dilemma** (M15, R = 2). "Claim 2–100. You both get the lower claim; the lower claimant gets +2, the higher −2."
- **Quick: Stag Hunt** (M17, X = 60%). "Rabbit = 3, guaranteed. Stag = 10 if 60%+ hunt stag."
- **Quick: Read the Room** (M18). "Do you reply to texts within 5 minutes?"

**Day 5**
- **Headline: Hide & Seek** (M7, G = 8). "8×8 grid. Hide where nobody looks; search where everybody hides."
- **Quick: One Step Ahead** (M2, N = 10). "Pick 1–10. You win if yours is exactly one more than the most popular pick."
- **Quick: RPS+** (M9, Rock 1 / Paper 3 / Scissors 2).

**Day 6**
- **Headline: The Lake** (M10, c = 5). "Take 0–10 fish. If the crowd averages over 5, the lake collapses."
- **Quick: Second Place** (M4). "Pick the 2nd most popular topping: pepperoni, cheese, mushroom, pineapple, sausage."
- **Quick: The Bar** (M5). "Cats 🐈 or Dogs 🐕?"

**Day 7**
- **Headline: Bank Run** (M12, q = 40%). "The pot grows each hour. It collapses once 40% have cashed out. Pick your hour."
- **Quick: Meet Me** (M16). "Meet a stranger in Times Square. Pick the time: 9am, noon, 3pm, 6pm, 9pm, midnight."
- **Quick: Read the Room** (M18). "Have you eaten cereal for dinner this month?"

### Week 2: Be Different

**Day 8**
- **Headline: Half** (M1, a = ½). "Pick 0–100. Closest to half the average wins."
- **Quick: Rarest Pick** (M6). "Pick the rarest color: red, orange, yellow, green, blue, purple, pink, black."
- **Quick: Read the Room** (M18). "Do you sleep with socks on?"

**Day 9**
- **Headline: Highest Unique** (M3-H, N = 50). "Pick 1–50. The highest number nobody else picks wins."
- **Quick: One Step Ahead** (M2, N = 10).
- **Quick: Stag Hunt** (M17, X = 50%).

**Day 10**
- **Headline: Split the 100** (M11). "Offer a stranger part of 100, and set the minimum you'd accept."
- **Quick: The Bar** (M5). "Morning person ☀️ or Night owl 🌙?"
- **Quick: Meet Me** (M16). "Pick a letter A–Z a stranger will also pick."

**Day 11**
- **Headline: Hide & Seek** (M7, G = 10). "10×10 grid. Bigger board, same rules."
- **Quick: RPS+** (M9, Rock 2 / Paper 2 / Scissors 1).
- **Quick: Read the Room** (M18). "Have you ever pretended to be on a phone call to avoid someone?"

**Day 12**
- **Headline: Far Out** (M1-F). "Pick 0–100. Farthest from the average wins."
- **Quick: Second Place** (M4). "Pick the 2nd most-used app: Instagram, TikTok, YouTube, Snapchat, X."
- **Quick: Penalty Kick** (M19). "Kick L/C/R, then dive L/C/R."

**Day 13**
- **Headline: Sealed Bid** (M13, P = 100). "Bid 0–100 for a prize worth 100. You face everyone one on one; the higher bid pays and wins."
- **Quick: Rarest Pick** (M6). "Pick the rarest superpower: flight, invisibility, teleport, time travel, mind reading."
- **Quick: Read the Room** (M18). "Is cereal a soup?"

**Day 14**
- **Headline: Lowest Unique XL** (M3, N = 1,000). "Pick 1–1,000. The lowest number nobody else picks wins."
- **Quick: One Step Ahead** (M2, N = 20). "Pick 1–20."
- **Quick: The Bar** (M5). "Shower in the morning or at night?"

### Week 3: Battles & Bids

**Day 15**
- **Headline: Blotto ×5** (M8, S = 100, K = 5). "Split 100 soldiers across 5 battlefields. Win 3 to win."
- **Quick: Three-Quarters** (M1, a = ¾). "Closest to three-quarters of the average wins."
- **Quick: Meet Me** (M16). "Pick a color a stranger will also pick."

**Day 16**
- **Headline: Price War** (M14, range 1–100). "Set a price. The cheaper seller wins each customer."
- **Quick: Stag Hunt** (M17, X = 70%).
- **Quick: Read the Room** (M18). "Do you know your blood type?"

**Day 17**
- **Headline: Traveler's Dilemma** (M15, R = 10). "Same as Day 4, but the bonus and penalty are now 10."
- **Quick: Rarest Pick** (M6). "Pick the rarest planet: Mercury, Venus, Mars, Jupiter, Saturn, Uranus, Neptune."
- **Quick: The Bar** (M5). "Window ✈️ or Aisle seat?"

**Day 18**
- **Headline: Weighted Blotto** (M8, S = 100, fields worth 1, 2, 3, 4, 5). "Fields are worth 1–5 points. Capture more than 7.5 to win."
- **Quick: Penalty Kick** (M19).
- **Quick: Read the Room** (M18). "Have you ever re-gifted something?"

**Day 19**
- **Headline: Bank Run** (M12, q = 25%). "Collapses once just 25% have cashed out."
- **Quick: Second Place** (M4). "Pick the 2nd most popular season: spring, summer, fall, winter."
- **Quick: RPS+** (M9, Rock 3 / Paper 1 / Scissors 2).

**Day 20**
- **Headline: Sealed Bid** (M13, P = 60, bids 0–100). "The prize is worth only 60. Overbid and you lose points."
- **Quick: One Step Ahead** (M2, N = 10).
- **Quick: Meet Me** (M16). "Pick a day of the week a stranger will also pick."

**Day 21**
- **Headline: Hide & Seek, three searches** (M7 variant, G = 8; seek 3 squares, scored on the total). "You get 3 searches today."
- **Quick: The Bar** (M5). "Pancakes 🥞 or Waffles 🧇?"
- **Quick: Read the Room** (M18). "Do you make your bed every morning?"

### Week 4: Greed & Trust

**Day 22**
- **Headline: Two-Thirds +20** (M1, a = ⅔, b = 20). "Closest to two-thirds of the average **plus 20** wins."
- **Quick: Stag Hunt** (M17, X = 40%).
- **Quick: Rarest Pick** (M6). "Pick the rarest card suit: ♠️ ♥️ ♦️ ♣️"

**Day 23**
- **Headline: The Lake, drought** (M10, c = 3). "Take 0–10 fish. The lake now collapses if the average exceeds 3."
- **Quick: Read the Room** (M18). "Would you rather be famous or rich?"
- **Quick: Meet Me** (M16). "Pick a US city a stranger will also pick."

**Day 24**
- **Headline: Traveler's Dilemma** (M15, R = 30). "Bonus and penalty are now 30."
- **Quick: Penalty Kick** (M19).
- **Quick: The Bar** (M5). "Text 💬 or Call 📞?"

**Day 25**
- **Headline: Lowest Unique, rematch** (M3, N = 100). Same as Day 2. Did the crowd learn?
- **Quick: RPS+** (M9, Rock 3 / Paper 2 / Scissors 1). Rematch of Day 1.
- **Quick: Read the Room** (M18). "Do you check your phone within 5 minutes of waking up?"

**Day 26**
- **Headline: Bank Run** (M12, q = 60%). "Collapses once 60% have cashed out."
- **Quick: Second Place** (M4). "Pick the 2nd most popular sport: football, basketball, soccer, baseball, tennis."
- **Quick: Read the Room** (M18). "Have you ever cried at a movie in a theater?"

**Day 27**
- **Headline: Split the 100, rematch** (M11). Same as Day 10.
- **Quick: One Step Ahead** (M2, N = 15). "Pick 1–15."
- **Quick: Stag Hunt** (M17, X = 60%). Rematch of Day 4.

**Day 28**
- **Headline: Price War, high floor** (M14, range 50–100). "Prices must be 50–100. The cheaper seller wins each customer."
- **Quick: Rarest Pick** (M6). "Pick the rarest number: 3, 7, 13, 21, 42, 69, 100."
- **Quick: Meet Me** (M16). "Pick an emoji a stranger will also pick: 😂 ❤️ 🔥 👍 😭 💀"

**Day 29**
- **Headline: Blotto ×4** (M8, S = 100, K = 4). "4 battlefields. Win 3 to win. A 2–2 split is a tie."
- **Quick: Read the Room** (M18). "Do you think you're above-average at this game?"
- **Quick: The Bar** (M5). "Sweet 🍬 or Salty 🥨?"

**Day 30: Finale**
- **Headline: Two-Thirds, rematch** (M1, a = ⅔). Same as Day 1. The reveal shows the Day 1 vs. Day 30 histograms side by side.
- **Quick: Lowest Unique Mini** (M3, N = 20). "Pick 1–20."
- **Quick: Read the Room** (M18). "Did your Conundrum rating go up this month?"

---

## Playtest notes

- **Learning curves:** compare Day 1 vs. Day 30 (Two-Thirds), Day 2 vs. Day 25 (Lowest Unique), Day 10 vs. Day 27 (Split the 100), Day 4 vs. Day 27 (Stag Hunt). Each is a "the crowd got smarter" content moment.
- **Parameter sweeps:** Traveler's Dilemma at R = 2 / 10 / 30 and Bank Run at q = 25 / 40 / 60% should produce visibly different histograms. Check that each feels distinct.
- **Score granularity:** M2, M4 and M17 produce many ties, which is why they're Quick puzzles only. If ties feel bad, add a predict-the-% tiebreak like M5.
- **Trait coverage:** across the 30 days, every card trait (Depth, Contrarian, Strategy, Greed, Trust, Risk, Conformity) is hit at least 4 times.
