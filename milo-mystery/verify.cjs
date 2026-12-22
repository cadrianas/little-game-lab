// Checks the rules, the solver, and every case.
//   node verify.cjs
'use strict';
const assert = require('assert'), core = require('./core.js'), SOURCE = require('./case-source.cjs');
global.window = {};
require('./cases.js');
const CASES = window.MYSTERY_CASES;

// Rules on a tiny garden: scent stops at the tree, notes read the right way round.
const tiny = core.prepare({map: ['.T.', 'XB.', '..W'], areas: ['AAB', 'AAB', 'CCB'], cast: ['a', 'b'], sniffs: [], clues: [{who: 0, type: 'above', arg: 1}]});
assert(tiny.lines[3].has(5), 'scent passes over a bench');
assert(!tiny.lines[0].has(2), 'scent stops at a tree');
assert(!tiny.stand.includes(1) && !tiny.stand.includes(3), 'no standing on trees or the scene');
assert(core.holds(tiny, tiny.clues[0], [0, 6]) && !core.holds(tiny, tiny.clues[0], [6, 0]), 'above means nearer the top');

assert.equal(CASES.length, 10);
assert.equal(new Set(CASES.map(c => c.id)).size, 10);
CASES.forEach((c, i) => {
  const src = SOURCE[i], g = core.prepare(c), label = c.id;
  assert.equal(c.id, src.id);
  for (const grid of [c.map, c.areas]) assert(grid.length === g.n && grid.every(r => r.length === g.n), `${label}: square`);
  assert.equal(c.map.join('').split('X').length, 2, `${label}: one scene`);
  assert.equal(g.areaIds.length, c.cast.length, `${label}: one area per animal`);
  for (const id of g.areaIds) {
    assert(c.names[id], `${label}: area ${id} has a name`);
    const all = g.areas.map((a, x) => (a === id ? x : -1)).filter(x => x >= 0), seen = new Set([all[0]]), queue = [all[0]];
    while (queue.length) for (const x of g.beside[queue.pop()]) if (g.areas[x] === id && !seen.has(x)) { seen.add(x); queue.push(x); }
    assert.equal(seen.size, all.length, `${label}: area ${id} is in one piece`);
  }
  c.cast.forEach((_, who) => assert(c.clues.some(k => k.who === who), `${label}: everyone says something`));
  const found = core.solutions(g, 2);
  assert.equal(found.length, 1, `${label}: exactly one solution`);
  const result = core.deduce(g);
  assert(result.solved, `${label}: solvable without guessing`);
  assert.deepEqual(result.spots, found[0], `${label}: solver and brute force agree`);
  assert.equal(c.cast[core.culprit(g, found[0])], src.culprit, `${label}: the ending names the right animal`);
  // Following hints from an empty board always finishes the case.
  const spots = Array(g.count).fill(null);
  for (let k = 0; k < g.count; k++) { const h = core.hint(g, spots); assert(h && h.why.length && h.cell === found[0][h.who], `${label}: hint ${k + 1}`); spots[h.who] = h.cell; }
  assert(core.solved(g, spots));
  console.log(`${label.padEnd(12)} ${g.n}×${g.n}  ${g.count} animals  ${c.clues.length} notes  ${result.rounds} rounds`);
});
console.log('All cases fair.');
