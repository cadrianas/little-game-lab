// Adds paw prints and notes to each hand-drawn garden, keeping only cases that
// have one solution and can be reasoned out without guessing.
//   node build-cases.cjs
'use strict';
const fs = require('fs'), path = require('path');
const core = require('./core.js'), SOURCE = require('./case-source.cjs');

function rng(seed) {
  return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const TRIES = Number(process.env.TRIES || 150), STEPS = 150;
const DIRECT = new Set(['on', 'area']);

// Every true thing animal `who` could say about this placement.
function trueNotes(g, spots, who) {
  const c = spots[who], notes = [], add = (type, arg) => notes.push({who, type, ...(arg === undefined ? {} : {arg})});
  if (g.map[c] !== '.') add('on', g.map[c]);
  add('area', g.areas[c]);
  for (const kind of 'TWCBFS') {
    if (!g.map.includes(kind)) continue;
    if (core.UNARY.beside(g, c, kind)) add('beside', kind);
    else if ('TWF'.includes(kind)) add('notBeside', kind);
  }
  add(core.UNARY.edge(g, c) ? 'edge' : 'notEdge');
  if (core.UNARY.besidePaw(g, c)) add('besidePaw');
  spots.forEach((o, i) => {
    if (i === who) return;
    for (const type of Object.keys(core.BINARY)) if (core.BINARY[type](g, c, o)) add(type, i);
  });
  return notes;
}

function build(src, index) {
  const rand = rng(9001 + index * 7919), pick = list => list[Math.floor(rand() * list.length)];
  const base = {map: src.map, areas: src.areas, cast: src.cast, clues: [], sniffs: []};
  const bare = core.prepare(base), culprit = src.cast.indexOf(src.culprit);
  const grass = bare.stand.filter(c => bare.map[c] === '.');
  let best = null;
  // A fixed number of tries, so rebuilding always gives the same cases.
  for (let tries = 0; tries < TRIES;) {
    const paws = [];
    while (paws.length < src.paws) { const c = pick(grass); if (!paws.some(p => p === c || bare.beside[p].includes(c))) paws.push(c); }
    const open = bare.stand.filter(c => !paws.includes(c));
    const order = bare.areaIds.map(id => [rand(), id]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
    const spots = order.map(id => pick(open.filter(c => bare.areas[c] === id)));
    if (spots.some(c => c === undefined) || core.culprit(bare, spots) !== culprit) continue;
    const sniffs = paws.map(cell => [cell, core.smelledFrom(bare, cell, spots).length]).sort((x, y) => x[0] - y[0]);
    if (sniffs.some(s => s[1] === 0) && src.paws < 3) continue;
    tries++;
    const g = core.prepare({...base, sniffs});
    const pools = spots.map((_, i) => trueNotes(g, spots, i));
    const fair = list => list.filter(c => DIRECT.has(c.type)).length <= src.direct
      // "Pip was next to me" and "Bramble was next to me" about one pair is a wasted note.
      && !list.some(x => list.some(y => x !== y && ((x.arg === y.who && y.arg === x.who) || (x.who === y.who && (x.type === y.type || (x.arg !== undefined && x.arg === y.arg))))));
    // How good is this set of notes? Unsolved sets rank below solved ones, and
    // closer to solved is better.
    const judge = clues => {
      g.clues = clues;
      const result = core.deduce(g);
      if (!result.solved) return {score: -1000 - result.domains.reduce((t, d) => t + Math.log2(d.size), 0), result};
      const kinds = clues.map(c => c.type);
      const spare = clues.filter(c => { g.clues = clues.filter(x => x !== c); return core.deduce(g).solved; }).length;
      const idle = sniffs.filter((_, i) => core.deduce(core.prepare({...base, clues, sniffs: sniffs.filter((_, j) => j !== i)})).solved).length;
      const off = Math.max(0, src.rounds[0] - result.rounds, result.rounds - src.rounds[1]);
      return {result, spare, idle, off, score: new Set(kinds).size * 2 - (kinds.length - src.cast.length) * 2 - spare * 4 - idle * 3 - off * 6
        - clues.filter(c => /^not|noSmell/.test(c.type)).length * 1.5
        + clues.filter(c => c.type === 'smell').length + (result.foundIn[culprit] === result.rounds ? 2 : 0)};
    };
    let clues = pools.map(pick);
    for (let k = 0; k < 50 && !fair(clues); k++) clues = pools.map(pick);
    if (!fair(clues)) continue;
    let now = judge(clues);
    for (let k = 0; k < STEPS; k++) {
      const next = clues.slice(), extras = clues.length - src.cast.length, roll = rand();
      const doubled = next.filter(c => next.filter(x => x.who === c.who).length > 1);
      if (roll < .2 && extras < src.extra) {
        const who = Math.floor(rand() * src.cast.length);
        if (next.filter(c => c.who === who).length > 1) continue;
        next.push(pick(pools[who]));
      } else if (roll < .3 && doubled.length) next.splice(next.indexOf(pick(doubled)), 1);
      else { const i = Math.floor(rand() * next.length); next[i] = pick(pools[next[i].who]); }
      if (!fair(next)) continue;
      const then = judge(next);
      if (then.score >= now.score) { clues = next; now = then; }
    }
    if (!now.result.solved || now.off) continue;
    if (!best || now.score > best.score) best = {...now, sniffs, clues, spots, rounds: now.result.rounds};
  }
  if (!best) throw new Error(`no fair version of ${src.id}`);
  best.clues.sort((x, y) => x.who - y.who);
  const {paws, rounds, direct, extra, culprit: who, ...story} = src;
  const out = {...story, sniffs: best.sniffs, clues: best.clues};
  if (core.solutions(core.prepare(out)).length !== 1) throw new Error(`${src.id} is not unique`);
  console.log(`${src.id.padEnd(12)} rounds ${best.rounds}  spare notes ${best.spare}  idle paws ${best.idle}  ${best.clues.map(c => src.cast[c.who] + ':' + c.type + (c.arg === undefined ? '' : ':' + (typeof c.arg === 'number' ? src.cast[c.arg] : c.arg))).join('  ')}`);
  return out;
}

// Each case is built in its own process, a few at a time.
if (process.argv[2] !== undefined) {
  const i = Number(process.argv[2]);
  fs.writeFileSync(process.argv[3], JSON.stringify(build(SOURCE[i], i)));
} else {
  const {spawn} = require('child_process'), os = require('os');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'milo-cases-')), queue = SOURCE.map((_, i) => i);
  const file = i => path.join(tmp, `${i}.json`);
  const worker = () => new Promise((done, fail) => {
    const next = () => {
      if (!queue.length) return done();
      const i = queue.shift();
      spawn(process.execPath, [__filename, String(i), file(i)], {stdio: 'inherit'}).on('exit', code => (code ? fail(new Error(`${SOURCE[i].id} failed`)) : next()));
    };
    next();
  });
  Promise.all(Array.from({length: Math.max(1, Math.min(6, os.cpus().length - 2))}, worker)).then(() => {
    const cases = SOURCE.map((_, i) => JSON.parse(fs.readFileSync(file(i), 'utf8')));
    fs.writeFileSync(path.join(__dirname, 'cases.js'), `// Generated by build-cases.cjs from case-source.cjs. Do not edit by hand.\nwindow.MYSTERY_CASES = ${JSON.stringify(cases, null, 1)};\n`);
    fs.rmSync(tmp, {recursive: true});
  }).catch(error => { console.error(error.message); process.exit(1); });
}
