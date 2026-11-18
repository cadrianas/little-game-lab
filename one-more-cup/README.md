# One More Cup

A standalone 9 × 9 stitch sudoku notebook. Open `index.html` directly or serve the repository with a static server.

Classic sudoku rules apply. Adjacent cells connected by a rose thread differ by at least five. Three fixed puzzles have unique solutions and can be completed with naked and hidden singles under the variant constraints.

Click a cell and use 1–9 or the number pad. P toggles pencil notes; Delete erases; arrow keys move; Ctrl/Cmd+Z undoes. Hints explain a single deduction. Progress and journal notes are stored locally per page. Rain audio is generated locally and starts only when enabled. Fonts use Google Fonts with local fallbacks.

Regenerate the deterministic puzzle bank from the repository root with `python3 one-more-cup/generate.py`. The generator verifies a full singles solution and all thread constraints before writing the bank.
