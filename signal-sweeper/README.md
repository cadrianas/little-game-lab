# Moonlattice: Blight — a firefly sweeping puzzle

Heal a 9×9 moon garden containing 12 hidden shadow spores. Every revealed
moonflower counts the spores in its eight neighboring tiles. Dark hedges divide
the lattice into 12 habitats, and each habitat contains exactly one spore.

The prototype contains six curated layouts verified to solve from the open
center flower using number and habitat deductions. Revealing a spore costs one
of three moonlight chances and seals it automatically. There is no timer.

## Controls

- Click or tap to reveal a moonflower.
- Right-click, hold, or press `F` to place a firefly seal.
- Use the arrow keys to move between garden tiles.

Open `prototype.html` directly or through the Little Game Lab index.

## Verify

```bash
node verify.cjs
```

The verifier checks habitat connectivity, one spore per habitat, the safe center
opening, and deduction-only solvability for every included garden.

## What this prototype is testing

- Do one-spore habitats create deductions that feel distinct from Minesweeper?
- Does removing the timer restore Moonlattice's calm character?
- Does long-press flagging feel reliable on touch devices?
- Do moonflowers and firefly seals communicate their roles without explanation?
