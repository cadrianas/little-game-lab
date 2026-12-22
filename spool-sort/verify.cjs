// Checks the rules, the solver and the whole level bank.
//   node spool-sort/verify.cjs
'use strict';
const assert = require('assert'), path = require('path');
const core = require('./core.js');
global.window = {};
require(path.join(__dirname, 'levels.js'));
const LEVELS = window.SPOOL_LEVELS;

// Rules.
const b = core.decode('aab|a|bb|');
assert.equal(core.moveCount(b, 0, 1), 0, 'cannot drop on a different colour');
assert.equal(core.moveCount(b, 0, 2), 1, 'same colour is fine');
assert.equal(core.moveCount(b, 0, 3), 1, 'empty peg is fine');
assert.equal(core.moveCount(core.decode('abb|cb|'), 0, 1), 2, 'whole run moves when it fits');
assert.equal(core.moveCount(core.decode('abbb|ccb|'), 0, 1), 1, 'only what fits moves');
assert.equal(core.moveCount(core.decode('aaaa|'), 0, 0), 0, 'no move onto itself');
assert.equal(core.moveCount(core.decode('a|bbbb'), 0, 1), 0, 'full peg takes nothing');
assert(core.solved(core.decode('aaaa|bbbb|')));
assert(!core.solved(core.decode('aaa|bbbba|')));
assert.equal(core.encode(core.decode('abc|ca|')), 'abc|ca|');
assert(!core.usefulMoves(core.decode('aaab|bbb|')).some(([a, t]) => a === 1 && t === 2), 'no pointless swaps');

// Solver: finds a real solution, proves a dead end.
const dead = core.decode('abab|baba');
assert(core.solve(dead).unsolvable, 'no room means no solution');
assert.deepEqual(core.solve(core.decode('aaaa|bbbb|')).path, []);

// Bank: 300 levels, distinct, fair openings, each solvable by replaying the solver's path.
assert.equal(LEVELS.length, 300);
assert.equal(new Set(LEVELS.map(l => core.key(core.decode(l)))).size, 300, 'no duplicate boards');
LEVELS.forEach((text, i) => {
  const board = core.decode(text);
  const colours = board.filter(p => p.length).length;
  board.flat().forEach(c => assert(c >= 0 && c < colours, `level ${i + 1}: colour out of range`));
  for (let c = 0; c < colours; c++) assert.equal(board.flat().filter(x => x === c).length, core.CAPACITY, `level ${i + 1}: colour ${c} count`);
  assert(board.every(p => p.length <= core.CAPACITY && !core.isDone(p)), `level ${i + 1}: starts with a finished peg`);
  const {path: moves} = core.solve(board);
  assert(moves, `level ${i + 1} must be solvable`);
  let state = board;
  for (const [from, to] of moves) { state = core.applyMove(state, from, to); assert(state, `level ${i + 1}: illegal move in solution`); }
  assert(core.solved(state), `level ${i + 1}: solution doesn't finish`);
});
const sizes = LEVELS.map(l => core.decode(l).length);
assert(sizes.every((n, i) => i === 0 || n >= sizes[i - 1]), 'difficulty never steps back');
console.log(`Spool Sort verified: rules, solver, and all ${LEVELS.length} levels solvable (${sizes[0]}–${sizes.at(-1)} pegs).`);
