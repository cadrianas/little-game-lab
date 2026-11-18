const fs = require('fs');

const html = fs.readFileSync(new URL('./prototype.html', `file://${__dirname}/`), 'utf8');
const extract = name => {
  const match = html.match(new RegExp(`(?:const [^;]*?\\b${name}|${name})=([\\s\\S]*?);\\n`));
  if (!match) throw new Error(`Missing ${name}`);
  return Function(`return (${match[1]})`)();
};

const SIZE = 7;
const REGIONS = extract('REGIONS');
const PUZZLES = extract('PUZZLES');
const neighbors = i => {
  const row = Math.floor(i / SIZE), col = i % SIZE, result = [];
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
    if (!dr && !dc) continue;
    const r = row + dr, c = col + dc;
    if (r >= 0 && r < SIZE && c >= 0 && c < SIZE) result.push(r * SIZE + c);
  }
  return result;
};

if (REGIONS.length !== SIZE * SIZE || new Set(REGIONS).size !== 7) throw new Error('Invalid habitat map');
for (let region = 0; region < 7; region++) {
  const habitat = REGIONS.map((value, i) => value === region ? i : -1).filter(i => i >= 0);
  const reached = new Set([habitat[0]]), queue = [habitat[0]];
  while (queue.length) {
    const i = queue.shift(), row = Math.floor(i / SIZE), col = i % SIZE;
    for (const next of [i - SIZE, i + SIZE, i - 1, i + 1]) {
      if (next < 0 || next >= SIZE * SIZE) continue;
      const nr = Math.floor(next / SIZE), nc = next % SIZE;
      if (Math.abs(nr - row) + Math.abs(nc - col) !== 1) continue;
      if (REGIONS[next] === region && !reached.has(next)) { reached.add(next); queue.push(next); }
    }
  }
  if (reached.size !== habitat.length) throw new Error(`Habitat ${region + 1} is disconnected`);
}

const placements = [];
function build(row, usedCols, current) {
  if (row === SIZE) {
    if (new Set(current.map(i => REGIONS[i])).size === SIZE) placements.push([...current]);
    return;
  }
  for (let col = 0; col < SIZE; col++) {
    if (usedCols.has(col)) continue;
    usedCols.add(col); current.push(row * SIZE + col);
    build(row + 1, usedCols, current);
    current.pop(); usedCols.delete(col);
  }
}
build(0, new Set(), []);

for (const puzzle of PUZZLES) {
  const flowerCells = Object.keys(puzzle.flowers).map(Number);
  if (puzzle.solution.length !== 7 || new Set(puzzle.solution).size !== 7) throw new Error(`${puzzle.name}: invalid firefly count`);
  if (flowerCells.some(i => puzzle.solution.includes(i))) throw new Error(`${puzzle.name}: firefly placed on flower`);
  for (const [cell, clue] of Object.entries(puzzle.flowers)) {
    const actual = neighbors(+cell).filter(i => puzzle.solution.includes(i)).length;
    if (actual !== clue) throw new Error(`${puzzle.name}: incorrect clue at ${cell}`);
  }
  const candidates = placements.filter(placement =>
    !flowerCells.some(i => placement.includes(i)) &&
    Object.entries(puzzle.flowers).every(([cell, clue]) => neighbors(+cell).filter(i => placement.includes(i)).length === clue)
  );
  if (candidates.length !== 1) throw new Error(`${puzzle.name}: expected one solution, found ${candidates.length}`);
  if (candidates[0].join(',') !== puzzle.solution.join(',')) throw new Error(`${puzzle.name}: stored solution mismatch`);
}

console.log(`Verified ${PUZZLES.length} unique Moonlattice: Bloom gardens.`);
