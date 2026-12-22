'use strict';
// Milo Investigates: rules, clue checks and a no-guessing solver.
// Shared by the game (window.MysteryCore) and the Node scripts (require).
//
// A case is a square garden split into areas, with one animal per area.
//   1. Exactly one animal was in each area.
//   2. Every animal's note is true.
//   3. Scent travels straight up, down, left and right until something solid
//      (tree, pond, flowerpots) stops it. A paw print shows how many animals
//      can be smelled from that square.
//   4. Exactly one animal can be smelled from the scene. That's who did it.
(function (root) {
  const SOLID = {T: 'tree', W: 'pond', C: 'flowerpots'};
  const STAND = {'.': 'grass', B: 'bench', F: 'flowers', S: 'stump'};
  const DIRS = [[-1, 0], [0, 1], [1, 0], [0, -1]];

  // Turn the stored rows of text into lookup tables.
  function prepare(source) {
    const n = source.map.length, map = source.map.join(''), areas = [...source.areas.join('')];
    const sniffs = source.sniffs.map(([cell, count]) => ({cell, count}));
    const scene = map.indexOf('X');
    const sniffCells = new Set(sniffs.map(s => s.cell));
    const row = c => Math.floor(c / n), col = c => c % n;
    const step = (c, [dr, dc]) => {
      const r = row(c) + dr, k = col(c) + dc;
      return r < 0 || k < 0 || r >= n || k >= n ? -1 : r * n + k;
    };
    const cells = [...map].map((_, i) => i);
    const beside = cells.map(c => DIRS.map(d => step(c, d)).filter(x => x >= 0));
    const lines = cells.map(c => {
      const seen = [];
      for (const d of DIRS) for (let x = step(c, d); x >= 0 && !SOLID[map[x]]; x = step(x, d)) seen.push(x);
      return new Set(seen);
    });
    const stand = cells.filter(c => STAND[map[c]] && !sniffCells.has(c));
    return {n, map, areas, areaIds: [...new Set(areas)], sniffs, scene, row, col, beside, lines, stand,
      count: source.cast.length, clues: source.clues, source};
  }

  // One-animal clues: does standing on this cell fit?
  const UNARY = {
    on: (g, c, kind) => g.map[c] === kind,
    beside: (g, c, kind) => g.beside[c].some(x => g.map[x] === kind),
    notBeside: (g, c, kind) => !g.beside[c].some(x => g.map[x] === kind),
    area: (g, c, id) => g.areas[c] === id,
    edge: (g, c) => g.row(c) === 0 || g.col(c) === 0 || g.row(c) === g.n - 1 || g.col(c) === g.n - 1,
    notEdge: (g, c) => !UNARY.edge(g, c),
    besidePaw: (g, c) => g.beside[c].some(x => g.sniffs.some(s => s.cell === x))
  };
  // Two-animal clues: speaker's cell, then the other animal's cell.
  const BINARY = {
    row: (g, a, b) => g.row(a) === g.row(b),
    col: (g, a, b) => g.col(a) === g.col(b),
    above: (g, a, b) => g.row(a) < g.row(b),
    below: (g, a, b) => g.row(a) > g.row(b),
    left: (g, a, b) => g.col(a) < g.col(b),
    right: (g, a, b) => g.col(a) > g.col(b),
    nextTo: (g, a, b) => g.beside[a].includes(b),
    smell: (g, a, b) => g.lines[a].has(b),
    noSmell: (g, a, b) => !g.lines[a].has(b)
  };
  const isBinary = clue => clue.type in BINARY;
  const holds = (g, clue, spots) => isBinary(clue)
    ? BINARY[clue.type](g, spots[clue.who], spots[clue.arg])
    : UNARY[clue.type](g, spots[clue.who], clue.arg);

  const smelledFrom = (g, cell, spots) => spots.reduce((list, c, i) => (c != null && g.lines[cell].has(c) ? [...list, i] : list), []);
  const culprit = (g, spots) => { const s = smelledFrom(g, g.scene, spots); return s.length === 1 ? s[0] : -1; };

  // Everything wrong with a full or partial board. Rules about animals that
  // are not on the board yet are left alone.
  function problems(g, spots) {
    const out = [], full = spots.every(c => c != null);
    for (const id of g.areaIds) {
      const inside = spots.reduce((l, c, i) => (c != null && g.areas[c] === id ? [...l, i] : l), []);
      if (inside.length > 1) out.push({kind: 'area', id, animals: inside});
    }
    for (const clue of g.clues) {
      if (spots[clue.who] == null || (isBinary(clue) && spots[clue.arg] == null)) continue;
      if (!holds(g, clue, spots)) out.push({kind: 'note', who: clue.who});
    }
    for (const s of g.sniffs) {
      const got = smelledFrom(g, s.cell, spots).length;
      if (got > s.count || (full && got !== s.count)) out.push({kind: 'sniff', cell: s.cell});
    }
    const atScene = smelledFrom(g, g.scene, spots).length;
    if (atScene > 1 || (full && atScene !== 1)) out.push({kind: 'scene'});
    return out;
  }
  const solved = (g, spots) => spots.every(c => c != null) && !problems(g, spots).length;

  // Deduce without guessing. Each round applies every rule once to what was
  // known at the start of the round, so the round count tracks how long the
  // chain of reasoning is. `why[i]` lists the rules that narrowed animal i.
  function deduce(g, placed = []) {
    let domains = Array.from({length: g.count}, (_, i) => new Set(placed[i] != null ? [placed[i]] : g.stand));
    const why = domains.map(() => []), foundIn = domains.map((_, i) => (placed[i] != null ? 0 : -1));
    const every = (set, f) => { for (const x of set) if (!f(x)) return false; return true; };
    const some = (set, f) => !every(set, x => !f(x));
    let rounds = 0;
    while (domains.some(d => d.size !== 1)) {
      const next = domains.map(d => new Set(d));
      let changed = false;
      const keep = (i, test, reason) => {
        let hit = false;
        for (const c of next[i]) if (!test(c)) { next[i].delete(c); hit = true; }
        if (hit) { changed = true; if (!why[i].some(w => w.kind === reason.kind && w.who === reason.who && w.cell === reason.cell)) why[i].push(reason); }
      };
      for (const clue of g.clues) {
        const reason = {kind: 'note', who: clue.who};
        if (!isBinary(clue)) { keep(clue.who, c => UNARY[clue.type](g, c, clue.arg), reason); continue; }
        const test = BINARY[clue.type], a = clue.who, b = clue.arg;
        keep(a, x => some(domains[b], y => test(g, x, y)), reason);
        keep(b, y => some(domains[a], x => test(g, x, y)), reason);
      }
      for (const id of g.areaIds) {
        const reason = {kind: 'areas'}, able = [];
        domains.forEach((d, i) => { if (some(d, c => g.areas[c] === id)) able.push(i); });
        const owner = domains.findIndex(d => every(d, c => g.areas[c] === id));
        if (owner >= 0) able.forEach(i => { if (i !== owner) keep(i, c => g.areas[c] !== id, reason); });
        else if (able.length === 1) keep(able[0], c => g.areas[c] === id, reason);
      }
      const counts = [...g.sniffs.map(s => ({cell: s.cell, count: s.count, reason: {kind: 'sniff', cell: s.cell}})),
        {cell: g.scene, count: 1, reason: {kind: 'scene'}}];
      for (const {cell, count, reason} of counts) {
        const line = g.lines[cell];
        const sure = [], maybe = [];
        domains.forEach((d, i) => { if (every(d, c => line.has(c))) sure.push(i); else if (some(d, c => line.has(c))) maybe.push(i); });
        if (sure.length === count) maybe.forEach(i => keep(i, c => !line.has(c), reason));
        else if (sure.length + maybe.length === count) maybe.forEach(i => keep(i, c => line.has(c), reason));
      }
      if (!changed) break;
      rounds++;
      domains = next;
      domains.forEach((d, i) => { if (d.size === 1 && foundIn[i] < 0) foundIn[i] = rounds; });
      if (domains.some(d => !d.size)) return {solved: false, contradiction: true, domains, rounds, why, foundIn};
    }
    return {solved: domains.every(d => d.size === 1), domains, rounds, why, foundIn, spots: domains.map(d => (d.size === 1 ? [...d][0] : null))};
  }

  // The next animal that can be placed from what is already on the board.
  function hint(g, placed) {
    const result = deduce(g, placed);
    let best = -1;
    result.foundIn.forEach((r, i) => { if (r > 0 && (best < 0 || r < result.foundIn[best])) best = i; });
    return best < 0 ? null : {who: best, cell: [...result.domains[best]][0], why: result.why[best]};
  }

  // Independent brute force: try every placement, one animal per area.
  function solutions(g, limit = 2) {
    const found = [], spots = Array(g.count).fill(null), used = new Set();
    const place = i => {
      if (found.length >= limit) return;
      if (i === g.count) { if (solved(g, spots)) found.push(spots.slice()); return; }
      for (const c of g.stand) {
        if (used.has(g.areas[c])) continue;
        spots[i] = c; used.add(g.areas[c]);
        if (!problems(g, spots).length) place(i + 1);
        used.delete(g.areas[c]); spots[i] = null;
      }
    };
    place(0);
    return found;
  }

  const api = {SOLID, STAND, UNARY, BINARY, isBinary, prepare, holds, smelledFrom, culprit, problems, solved, deduce, hint, solutions};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.MysteryCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
