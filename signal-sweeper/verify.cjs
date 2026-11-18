const fs = require('fs');

const html = fs.readFileSync(new URL('./prototype.html', `file://${__dirname}/`), 'utf8');
const extract = name => {
  const match = html.match(new RegExp(`const ${name}=([\\s\\S]*?);\\n`));
  if (!match) throw new Error(`Missing ${name}`);
  return Function(`return (${match[1]})`)();
};

const SIZE = 9;
const START = 40;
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

if (REGIONS.length !== SIZE * SIZE) throw new Error('Region map is not 9×9');
const regionCells = Array.from({ length: 12 }, (_, region) =>
  REGIONS.map((value, i) => value === region ? i : -1).filter(i => i >= 0)
);

for (const [region, cells] of regionCells.entries()) {
  if (!cells.length) throw new Error(`Habitat ${region + 1} is empty`);
  const reached = new Set([cells[0]]), queue = [cells[0]];
  while (queue.length) {
    const i = queue.shift(), row = Math.floor(i / SIZE), col = i % SIZE;
    for (const next of [i - SIZE, i + SIZE, i - 1, i + 1]) {
      if (next < 0 || next >= SIZE * SIZE) continue;
      const nr = Math.floor(next / SIZE), nc = next % SIZE;
      if (Math.abs(nr - row) + Math.abs(nc - col) !== 1) continue;
      if (REGIONS[next] === region && !reached.has(next)) { reached.add(next); queue.push(next); }
    }
  }
  if (reached.size !== cells.length) throw new Error(`Habitat ${region + 1} is disconnected`);
}

function solves(puzzle) {
  const mines = new Set(puzzle.mines), revealed = new Set(), flagged = new Set();
  const count = i => neighbors(i).filter(n => mines.has(n)).length;
  const reveal = seed => {
    const queue = [seed];
    while (queue.length) {
      const i = queue.shift();
      if (revealed.has(i) || flagged.has(i) || mines.has(i)) continue;
      revealed.add(i);
      if (!count(i)) neighbors(i).forEach(n => queue.push(n));
    }
  };
  reveal(START);
  let changed = true;
  while (changed) {
    changed = false;
    for (const i of [...revealed]) {
      const around = neighbors(i), unknown = around.filter(n => !revealed.has(n) && !flagged.has(n));
      const nearbyFlags = around.filter(n => flagged.has(n)).length, clue = count(i);
      if (unknown.length && nearbyFlags === clue) unknown.forEach(n => { reveal(n); changed = true; });
      else if (unknown.length && nearbyFlags + unknown.length === clue) unknown.forEach(n => { flagged.add(n); changed = true; });
    }
    for (const cells of regionCells) {
      const flags = cells.filter(i => flagged.has(i)).length;
      const unknown = cells.filter(i => !revealed.has(i) && !flagged.has(i));
      if (flags === 1 && unknown.length) unknown.forEach(n => { reveal(n); changed = true; });
      else if (!flags && unknown.length === 1) { flagged.add(unknown[0]); changed = true; }
    }
  }
  return revealed.size === SIZE * SIZE - 12;
}

for (const puzzle of PUZZLES) {
  if (puzzle.mines.length !== 12 || new Set(puzzle.mines).size !== 12) throw new Error(`${puzzle.name}: invalid spore count`);
  for (const cells of regionCells) if (cells.filter(i => puzzle.mines.includes(i)).length !== 1) throw new Error(`${puzzle.name}: habitat rule failed`);
  if (puzzle.mines.includes(START) || neighbors(START).some(i => puzzle.mines.includes(i))) throw new Error(`${puzzle.name}: unsafe opening`);
  if (!solves(puzzle)) throw new Error(`${puzzle.name}: requires guessing`);
}

console.log(`Verified ${PUZZLES.length} no-guess Moonlattice gardens.`);
