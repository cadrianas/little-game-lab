# A Little Sudoku Garden

Two cozy Sudoku places, each with 365 daily puzzles (730 total), dated September 11, 2026 through September 10, 2027.

- **Morning Garden:** 6×6, 2×3 boxes; complete a row to bloom a flower and restore color to the garden. 16–20 givens per puzzle.
- **Rainy Greenhouse:** 9×9, 3×3 boxes; complete a box to bloom one of nine plants. The scene starts green and welcoming; optional synthesized rain pauses in a hidden tab. 30–40 givens per puzzle.

Open `prototype.html` or `greenhouse.html`, directly or from Little Game Lab. No installation, server, or build is required. The date picker, previous/next buttons, and Today button allow access to the full year. Browser-local today selects the puzzle on opening; an explicit `?date=YYYY-MM-DD` takes precedence. An open puzzle never changes underneath the player at midnight. Outside the scheduled year, the closest available date is used, without recycling puzzles.

Each mode and date saves its values and pencil notes independently in browser storage. Switching places retains the selected date. Day one preserves the original prototype puzzle and storage key. Undo history is session-local. No timer or streak pressure.

Keyboard: 1–6 or 1–9, arrows, P for pencil, Delete to erase, Ctrl/⌘ Z to undo. Hints explain a single-candidate step or identify an entry that needs revisiting.

## Puzzle authoring and verification

`puzzles.js` is the shipped, ordered puzzle bank. Every puzzle has a distinct clue layout within its mode, one solution, and can be solved with single-candidate deductions. New puzzles start from randomized completed grids; clue removal preserves singles-only solvability. The original two puzzles are retained as day one. Generated garden artwork uses OpenAI imagegen.

Run from the repository root:

- `node sudoku-garden/generate-puzzles.cjs` — reproducible generation using a fixed seed. Do not reorder or replace published dates: that would invalidate player progress.
- `node sudoku-garden/verify-bank.cjs` — independently check all 730 clue sets, solutions, uniqueness, deduction paths, distinct clue layouts, and calendar boundaries.
- `node sudoku-garden/verify.cjs` — check gameplay, date selection and storage keys at the beginning and end of the schedule for both modes.
- `node sudoku-garden/verify-portal.cjs` — check the CrazyGames layer against a mocked SDK.

## CrazyGames build

`node sudoku-garden/build-portal.cjs` writes `portal/` and `portal.zip` (about 0.5 MB) for upload. It copies the two pages with the hub link removed, renames the morning garden to `index.html`, and adds the CrazyGames HTML5 SDK v3 plus `portal.js` / `portal.css`. Rebuild after any change to the game.

`portal.js` initializes the SDK before loading the game, so saves go through the SDK Data module (choose the "Progress Save" option when submitting). In the portal:

- Each garden has 3 free hints; after that the hint button offers an optional short video (rewarded ad), at most once every 30 seconds. Nothing is granted if the video fails; ad-blocked players see a notice instead.
- Finishing a garden shows **Next garden →**; a midgame ad may play before the next garden opens (the SDK decides frequency). Navigation buttons never trigger ads.
- `gameplayStart` / `gameplayStop` bracket active solving; audio mutes during ads and when the site's mute setting is on.
- Anywhere other than CrazyGames (SDK environment `disabled` or SDK missing), it runs exactly like the hub version: no ads, unlimited hints, browser saves.

The page art ships as `garden.webp` / `greenhouse.webp` (1000 px wide); the original PNGs are kept as source art and are not shipped.
