# Spool Sort

A thread-sorting puzzle from the Mending Room. Each peg holds up to four bobbins. Tap a peg to lift its top thread, then tap another peg. A thread goes onto an empty peg or onto its own colour. A level is done when every peg holds one colour.

Pitch: the sort puzzle that plays fair.
- No lives, energy or timers.
- Undo is free and unlimited.
- After each move the solver checks whether the board can still be finished. If it can't, a note appears with a free **Rewind** back to the last move that still works. Players can turn the note off under "How to sort".
- "Show a move" points at the solver's next move from the current board.

Each colour also carries a symbol, so players don't have to tell colours apart by shade alone. Sound is off until turned on. There are no images: the whole game is about 50 KB.

## Levels
300 levels in 12 chapters of 25 (Linen, Cotton, … Chambray), going from 3 to 10 colours, always with 2 empty pegs. Each level unlocks when the one before it is solved, and any solved level can be replayed. Progress and the current board are saved under `spool-sort-v1`.

```bash
node spool-sort/generate-levels.cjs   # rebuild levels.js (fixed seed)
node spool-sort/verify.cjs            # rules, solver, every level solvable
```
The generator deals random boards and keeps only the ones the solver can finish, with no peg finished or nearly finished at the start and a minimum solve length for each stage. Keep the order of published levels, because saved progress refers to level numbers.

## CrazyGames build
`portal.js`, `portal.css`, `build-portal.cjs` and `verify-portal.cjs` follow the Sudoku Garden template.

```bash
node spool-sort/verify-portal.cjs     # stand-in SDK checks
node spool-sort/build-portal.cjs      # writes portal/ and portal.zip (~20 KB)
```
Ads:
- **Hints:** 3 free per level, then an optional rewarded video (30 s cooldown). The reward is given only on `adFinished`.
- **Midgame ads:** never in a player's first session. After that, at most one every 3 levels, and only on "Next level".
- **Never ads:** undo, rewind and restart.

The game is muted during ads and follows the site's mute setting. Players with an ad blocker get a notice and keep everything that's free. Saves go through the SDK Data module, and `gameplayStart` fires only after `loadingStop`.
