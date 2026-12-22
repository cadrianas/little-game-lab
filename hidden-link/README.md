# Hidden Link — mystery-theme word search

Find five hidden five-letter words in a 6×6 grid, then identify the connection
they share. Words may run horizontally, vertically, diagonally, and backward.
There is no timer.

The theme guess unlocks after two discoveries. The main performance measure is
how many words the player needed before identifying the link. Found words
transform into new letters, but their cells never overlap another target, so
the five answers can be discovered in any order.

Selecting an incidental five-letter ENABLE word is explicitly accepted as a
real word and carries no penalty. Only curated, familiar words become hidden
targets. This separates broad guess validation from fair puzzle construction.

## Build and verify

```bash
python3 generate.py
python3 export_playtest.py
python3 verify.py
```

Open `prototype.html` directly. It is self-contained, and completed playtest
results remain in browser-local storage.

## Vocabulary

The generator shares `../letter-economy/data/enable1.txt`, the public-domain
ENABLE word list. It provides Scrabble-style validation without depending on
the licensed TWL or SOWPODS dictionaries. Target words and theme-answer aliases
are curated in `generate.py`.

## What this prototype is testing

- Does discovering two words provide enough information to attempt the link?
- Is “real word, not part of the mystery” feedback perceived as fair?
- Does solving the theme early make the remaining search more satisfying?
- Are tile transformations delightful without disrupting the search?
- Do players prefer literal categories or wordplay connections?
