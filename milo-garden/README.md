# Milo & the Firefly Garden

A standalone, offline-capable browser game with 389 unique 10×10 puzzle layouts (365 evening walks and 24 harder Deep Woods gardens), Milo's three illustrated poses, and optional locally synthesized music. Open `index.html`. All runtime files are in this folder; no dependency on the Firefly or Little Game Lab folders, package installation, account, or external service is required.

Place one firefly per connected habitat, match the row and column totals, satisfy each moonflower's orthogonal neighbor count, and ensure every firefly lights a flower. Hints and undo are available. Completion leaves Milo asleep beside the board.

Use the walk selector or arrows to explore the evening walks and Deep Woods layouts. In-progress grids, leaf notes, move/hint counts, completed walks, last-open walk and volume are saved in browser-local storage. The original six gardens keep their IDs; old completion records migrate when available on the same origin. Reset clears only the current grid. A different browser or origin has its own saves.

## Music

Tap Music to start an original synthesized arrangement: soft sine tones with a slow arpeggio over four warm chords. No autoplay or downloaded recordings. Volume is adjustable and remembered. Music pauses in hidden tabs and stops when turned off or the page is left. Playback must be explicitly started again after a reload.

## Generate and verify

- `python3 generate.py`: reproducible generation of the bank; retains the six originals. Do not replace published puzzle IDs with different layouts.
- `python3 verify.py`: exhaustively verify connected habitats, unique solutions, necessary flower clues, distinct layouts, and preservation of the originals.
- `python3 generate_challenges.py`: generate 24 harder gardens with cells unresolved by basic exact-count deductions. This benchmark is a difficulty filter, not a complete model of human solving.
- `python3 verify_challenges.py`: exhaustively verify uniqueness and connectivity for the harder bank and check its difficulty ratings.
- `python3 build.py`: embed the bank in `index.html`.

For static hosting or offline distribution, ship `index.html`, `milo.css`, `standalone.css`, `milo.js`, `standalone.js`, `music.js`, and the three `milo-*.png` images. The accompanying ZIP contains these runtime files only. The 365 layouts are freely selectable rather than date-locked.

## Pencil and undo

Pencil marks are tentative fireflies and do not count toward any clue or completion. Turn Pencil off and tap a tentative firefly to confirm it. Undo retains the last 10 board changes per walk, including across reloads. Existing saved grids remain compatible.

Completing a garden opens a dismissible Milo pop-up with a brief confetti animation. Reduced-motion preferences disable the confetti. Reopening a saved completed garden does not trigger the pop-up; its celebration can be replayed from the completed garden controls. Include `celebration.js` when distributing the game.

Flowers show their exact target and current/needed count. Fully satisfied flowers glow gold and show a checkmark. Tap a flower to highlight its orthogonal neighbours without making a move.

## Sequential campaign edition

Open `app.html` for the first app-oriented campaign prototype. Its 365 levels use the fixed, versioned ID order in `campaign.json`. Level 1 starts unlocked; completing a level unlocks the next. Completed levels can be reopened, and Replay level clears the board without removing completion or the original completion statistics. Continue opens the first unfinished campaign level. Completing level 365 ends the campaign; Deep Woods is excluded.

Campaign boards, notes, the last ten undo states, move/hint counts, current puzzle ID, and first-completion records are stored together under `milo:campaign:progress:v1`. The original `index.html` retains freely selectable gardens and its existing saves. Browser progress is not automatically imported into the campaign. Both editions share artwork and music volume settings.

Run `python3 build.py` to rebuild both entry points from source. Do not change released campaign IDs or ordering without a migration. The campaign adds `campaign-model.js`, `campaign.js`, and `campaign.css` to the existing runtime assets; `standalone.js` is used only by the original edition. This is a browser prototype, not yet an Android package or the planned phone-layout redesign. Campaign pages allow scrolling on phones so completion controls remain reachable.

Run `node test-campaign.cjs` for progression and save-record checks. `test-campaign-browser.cjs` uses Playwright and Chrome to verify unlocks, navigation guards, completion, replay, reload/resume, undo, the final level, and preservation of the original edition. Set `MILO_CHROME` for a different Chrome executable.

### App interface

The app opens on Home with Milo, Continue with the current level number, Choose a level, and a completion count. Levels presents the 365 playable puzzles as numbered stepping stones on a scrollable, winding garden path. Completed stones and their connecting trail light up; Milo marks the next playable level. The map automatically scrolls to the first unfinished level. New installations start at Level 1; existing campaign progress is preserved. A separate More levels note explains that levels 366–700 are planned. Those levels do not modify campaign IDs, the save version, or the completion denominator until actual puzzle content is added.

Home and Levels remain available during play. Settings contains music controls, volume, and How to play. First-play instructions appear when entering a puzzle rather than covering Home. Existing unfinished boards and completion records are preserved. The puzzle screen includes an Enlarge board toggle for horizontal and vertical exploration at larger cell sizes. Completion shows moves and hints alongside Milo and Next level. Next level briefly reveals the newly unlocked stone on the map before opening its puzzle. Home/Levels navigation cancels a pending transition; reduced-motion preferences skip the animation and open the puzzle directly.

`app-shell.html` provides the screen markup and `campaign-ui.js` handles presentation and navigation; include both generated `app.html` and `campaign-ui.js` when distributing the app runtime (the fragment is build-time only). Run `test-campaign-ui.cjs` with Playwright for screen navigation, upcoming-level guards, saved-game resume, settings, and phone viewport checks.

### Interaction and layout updates

The map includes a section jump control and a Play button for the next unlocked level. `garden-map.svg` provides local vector scenery; include it with the app assets. No new puzzle content or save schema changes are introduced.

The app uses explicit Firefly, Mark empty, and Pencil placement tools. Tapping a square places the selected mark; tapping the same mark again clears it. Undo still restores the previous board state. Restarting an unfinished board asks for confirmation; replaying a finished level keeps its completion record. These app-only interactions do not change the freely selectable browser edition.

The phone puzzle uses the available width, offers zoom, and includes a direct return to the garden path. Placement, restart cancellation, map jumps, board width, completion, and persistence are exercised by the browser UI checks. Physical Android-device testing is still pending.
