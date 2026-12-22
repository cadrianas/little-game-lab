# Milo Investigates

Ten small garden mysteries. Read what each animal says, work out where everyone
was, then follow the scent to find out who did it. Open `prototype.html`. No
account, network or install needed, and progress stays in the browser.

## Rules

1. There was one animal in each part of the garden.
2. Every animal tells the truth.
3. Scent travels straight up, down, left and right until a tree, the pond or
   flowerpots stop it. Animals and area lines don't stop it.
4. A paw print's number is how many animals Milo can smell from that square.
5. Only one animal can be smelled from the scene. That's who did it.

Keys: arrows move around the garden, Enter places, `1`–`7` choose an animal,
`p` / `m` / `n` switch between Place, Maybe and Nobody, `z` undoes, `h` hints.

## Making and checking cases

- `case-source.cjs`: the hand-written stories, gardens and difficulty settings.
- `node build-cases.cjs`: adds the paw prints and notes, then writes `cases.js`.
  It takes about 10 seconds and always gives the same result. Changing a garden
  or its settings changes that case's puzzle, so players' saved boards for it
  may no longer make sense.
- `node verify.cjs`: proves every case has exactly one solution, can be solved
  without guessing, and ends with the animal named in the story.

To run it elsewhere, ship `prototype.html`, `style.css`, `core.js`, `cases.js`,
`art.js`, `game.js` and the two `.webp` images.

## Playtest questions

Players can rate each case, then use **Copy my playtest notes** in the case book
to send you their hints, wrong guesses and ratings. Worth asking:

- Did the scent rule make sense by the end of case 1?
- Did they work it out, or lean on hints?
- Did they want the next story?
