# Moonlattice: Bloom — a reverse sweeping puzzle

Place seven fireflies in a 7×7 moon garden so every numbered moonflower receives
exactly the light it needs from its eight neighboring tiles. Each row, column,
and colored habitat contains exactly one firefly. Flowers cannot hold fireflies.

The prototype contains five curated, uniquely solvable gardens. It is a sister
game to Moonlattice: Blight: Blight asks players to uncover hidden threats,
while Bloom reveals every clue and asks players to construct the solution.

## Controls

- Tap or click an empty tile to cycle through firefly, leaf note, and empty.
- Right-click a tile to toggle a leaf note.
- Use arrow keys to move, Space or Enter to cycle, and `X` to mark a leaf note.

## Verify

```bash
node verify.cjs
```

## What this prototype is testing

- Does reverse-Minesweeper placement feel distinct from uncovering?
- Are eight-neighbor flower counts readable at a glance?
- Do row, column, and habitat constraints create satisfying deductions?
- Does live blooming make experimentation feel rewarding?
