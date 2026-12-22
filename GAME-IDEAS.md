# Game ideas: handoff

What's left to build after Sudoku Garden's CrazyGames build (branch `add-nine-games-and-sudoku-portal`, commit 12827a0). The ideas come from the November 2026 market research and the portal audit of the existing prototypes.

## Ground rules from the research

These apply to every idea below.

- **Ship to the web portals (CrazyGames, Poki) first.** Take a game to iOS only once it holds players on the web. iOS ad income dropped after Apple's tracking prompt, and getting players there costs money.
- **Puzzle games earn the most from ads.** About 53% of mobile-game ad revenue comes from puzzle games. Block, sort and screw puzzles grew about 46%.
- **Load fast.** Keep the first download under 20 MB, and under 1 MB where possible. Playing should start within seconds, with no account and no long tutorial.
- **Players like:**
  - a daily habit
  - steady progress and unlocks
  - **rewarded** ads they choose to watch for a hint, undo or extra life (45% are fine with these)
- **Players hate** these, so make avoiding them the selling point:
  - lives or energy timers
  - an ad after every level
  - fake close buttons
  - ads that show gameplay not in the game
  - difficulty spikes built to sell boosters
  - rewards that don't arrive
- **CrazyGames SDK v3 rules:**
  - Interrupting (midgame) ads only between levels; the SDK limits them to one every 3 minutes.
  - Give the reward only on `adFinished`.
  - Mute the sound while an ad plays.
  - Show a notice to players with ad blockers.
  - Never put an ad on a navigation button.
  - Call `gameplayStart` / `gameplayStop` when play starts and stops.
  - Use relative paths only, and never link out to other sites.

**Template to copy:** `sudoku-garden/portal.js` (the SDK wrapper), `build-portal.cjs` (the build) and `verify-portal.cjs` (tests with a stand-in SDK). Reuse all three for each new portal game.

## New games (original designs in proven genres)

### 1. A sort or flow puzzle that plays fair ★ suggested next
- **Genre:** sorting colours and items, or drawing flow paths. It's trending in 2026: flow-style puzzles topped the hybrid-casual puzzle rankings.
- **Twist:** no lives, unlimited free undo, and an optional ad for a hint. Pitch it as "the sort puzzle that doesn't scam you."
- **Ads:**
  - rewarded hint, or "show the next move"
  - midgame ad every 3–5 levels, never in the first session
- **Content:** levels made by a generator with a solver check, like Sudoku Garden's bank checks. Bonus hard levels are optional; the main path stays fair.
- **Head start:** The Mending Room (below) is already close to a flow puzzle.

### 2. A block-placing puzzle with a daily seed
- **Genre:** the largest ad-revenue puzzle genre, where you place shapes on a grid and clear lines.
- **Twist:** a daily board that's the same for everyone, plus a shareable result and a daily leaderboard. That brings the daily habit your other games already have. Endless mode runs alongside it.
- **Ads:**
  - rewarded "one more piece" or "undo last move" when the board fills up
  - midgame ad between runs
- **Watch out:** the design and art must be original. It can share the genre, but not look like Block Blast or any other existing game.

### 3. A cozy idle garden (grown from Milo Garden)
- **Genre:** idle / incremental. Progress builds while the player is away, and coming back pays off.
- **Ads:** they come naturally. "Double this harvest?", "Speed up this bloom?".
- **Head start:** Milo's character, campaign map and music. The Firefly and Moonlattice puzzles could become mini-games that unlock plants.

### 4. A one-touch physics game
- **Why:** reach on Poki and CrazyGames. Casual physics games such as Plonky were among Poki's 2025 top games, and word and logic games may get fewer plays there.
- **Design:** one input (tap or hold), short runs, instant restart, and a goal that's easy to read.
- **Ads:** rewarded "continue from here" once per run, and midgame between runs.
- **Watch out:** it must be fully original, not a copy of an existing physics game.

## Existing prototypes: next up for the portals

From the audit. Each needs about the same work as Sudoku Garden:
- compress the images to WebP
- add a "Next puzzle" button and open up the archive
- add the SDK with rewarded hints and a midgame ad between puzzles
- add a loading state
- remove playtest features
- check the layout on phone and desktop

| Order | Game | Puzzles | Notes |
|---|---|---|---|
| 1 | **The Mending Room** | 365 | Closest to the flow trend. Drag and touch already work. `linen.png` is about 3 MB and needs compressing. |
| 2 | **Milo & the Firefly Garden** | 389 + campaign | Most like a finished product. The three Milo poses are 2.6–3.8 MB each and also duplicated in `firefly/`. Don't ship the 8 MB `milo-firefly-garden.zip`. Remove the playtest and export features. |
| — | Firefly, Moonlattice: Bloom, Moonlattice: Blight | 5–6 each | Too few puzzles to ship alone. Fold them into Milo as extra modes. Remove the links out to GitHub Pages. |
| — | One More Cup, Little Window | 1–3 | Fold them into Sudoku Garden as bonus notebooks. |
| — | Branching Ladder | 365 days | Good, but English-only. Better for your own site or iOS. Bundle the Google Fonts with the game. |
| — | Word Orbit, Hidden Link, Letter Economy, World Orbit | 6–30 | English playtest builds that rely on the phone's keyboard. Hold for now. World Orbit's country data (CC BY-SA) needs credit shown in the game if it ships. |
| — | Switchyard | — | No browser version yet. |

## Suggested order
1. Submit `sudoku-garden/portal.zip` to CrazyGames with **Progress Save** ticked, and watch the real ads in their preview.
2. Make The Mending Room portal-ready using the Sudoku Garden template.
3. Build new idea 1 (fair sort/flow) or idea 2 (daily block puzzle).
4. Take whichever performs best on the portals to iOS, with AdMob or AppLovin rewarded ads.

## Sources
The research sources are listed in full in the original research reply. The main ones:
- CrazyGames docs: [ads requirements](https://docs.crazygames.com/requirements/ads/), [monetization guide](https://docs.crazygames.com/resources/ad-monetization-guide/), [rewarded ads deep dive](https://docs.crazygames.com/resources/rewarded-ads-deep-dive/), [technical requirements](https://docs.crazygames.com/requirements/technical/)
- Poki: [what makes a high-quality browser game](https://poki.com/blog/what-makes-high-quality-browser-game), [2025 year in review](https://poki.com/blog/2025-at-poki-a-year-in-review)
- [Sensor Tower ad monetization 2026](https://gamedevreports.substack.com/p/sensor-tower-mobile-game-ad-monetization), [AppMagic Casual H1 2026](https://appmagic.rocks/research/casual-report-H12026), [Mobidictum Q3 2026 hybridcasual puzzle report](https://mobidictum.com/hybridcasual-puzzle-report-q3-2026-pixel-flow/)
