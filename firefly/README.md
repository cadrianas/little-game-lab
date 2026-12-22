# Firefly — garden logic puzzle

Place one firefly in every colored habitat. Glowing dots around the garden show
how many fireflies belong in each row and column. Each moonflower's illuminated
petals show exactly how many orthogonally neighboring fireflies it needs, and
every firefly must illuminate at least one flower.

The v2 prototype contains six deterministic, uniquely solvable puzzles. Its
moonflower clues are necessary to distinguish the solution, rather than being
decorative additions to a one-per-line puzzle. It works
offline as a self-contained static page and stores completed puzzle results in
browser-local storage.

## Build and verify

```bash
python3 generate.py
python3 export_playtest.py
python3 verify.py
```

Open `prototype.html` directly after generating it.

## What this prototype is testing

- Is the base row/column/habitat rule immediately understandable?
- Do moonflowers create satisfying deductions rather than visual noise?
- Does cycling between firefly, leaf note, and empty feel natural on mobile?
- Are explanatory hints useful without giving away too much?
- Does the calm nighttime presentation invite another puzzle?

## Wide Garden

`wide.html` adds six dedicated 10×10 puzzles with ten connected habitats and ten fireflies. Switch between the original set and Wide Garden using the links above the board. Wide results use a separate storage key. On narrow screens, scroll the board horizontally; cells remain large enough to place fireflies and read the petals.

Regenerate with `python3 generate_wide.py`, then run `python3 export_playtest.py`. Verify with `python3 verify.py wide-days.json`. The verifier checks connected habitats and exhaustively counts base placements without an enumeration cap, then confirms uniqueness and necessary moonflower clues. Original puzzle data and completion records are preserved.

## Milo & the Firefly Garden

Wide Garden uses a separate `milo.css` / `milo.js` presentation layer and three reference-based Milo illustrations. Sitting, paw-up, and sleepy poses accompany play. Reactions acknowledge locally valid placements, not proof of a correct solution. Completion keeps the board visible and offers another evening walk; the original gardens retain their existing result screen. Puzzle data, rules, IDs, and saved completion results are unchanged.

The export script includes the Milo layer only in `wide.html`. Keep the companion CSS, JavaScript, and three PNGs beside the HTML when distributing the wide version; the original prototype remains self-contained.
