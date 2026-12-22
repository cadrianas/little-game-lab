# Little Window

A standalone 9 × 9 Japanese sums sudoku with an ink/paper teacup picture. Open index.html, or serve the parent game collection.

Each row, column and box contains 1–9. Outside clues list sums of consecutive ink groups, separated by one or more paper cells. Zero denotes an all-paper line. Every cell must have both a digit and an ink/paper mark. The finished board can hide its digits to show the picture.

One introductory puzzle. Number clues are independently solvable by sudoku singles; sum clues also support picture deductions while digits are incomplete. This first page deliberately allows completing the sudoku before the picture. Hints enumerate safe line patterns using candidate-sum support, then use sudoku singles. Local storage saves numbers, pencil notes and marks. Undo is available during the session.

Run `npm test` to walk through the whole game via its hint logic, checking completion, reveal and undo. Run `npm run build` for the standalone Worker output. The parent static collection remains directly playable.
