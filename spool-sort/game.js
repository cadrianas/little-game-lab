'use strict';
// Spool Sort: the page. Rules and solver live in core.js, levels in levels.js.
// An optional portal layer (portal.js, CrazyGames build only) may set
// window.SpoolPortal before this runs; without it there are no ads at all.
const core = window.SpoolCore, LEVELS = window.SPOOL_LEVELS;
const $ = id => document.getElementById(id);
const COLOURS = [
  ['madder', '#c0504d', '●'], ['saffron', '#e2a73a', '▲'], ['indigo', '#3d4f8f', '◆'], ['moss', '#6f8f3e', '✿'],
  ['plum', '#7d4a7a', '✦'], ['teal', '#2f8c8a', '■'], ['rose', '#e9a0ae', '❤'], ['walnut', '#7a5135', '✚'],
  ['sky', '#8ec3e6', '☾'], ['charcoal', '#3b3b40', '♣'],
];
const LIGHT = new Set([1, 6, 8]);
const CHAPTERS = ['Linen', 'Cotton', 'Wool', 'Silk', 'Tweed', 'Velvet', 'Denim', 'Lace', 'Felt', 'Corduroy', 'Muslin', 'Chambray'];
const PER_CHAPTER = 25;
const KEY = 'spool-sort-v1';
const portal = window.SpoolPortal || null;
const store = () => (portal && portal.storage) || window.localStorage;

let solvedLevels = new Set(), warnings = true, sound = false, adMuted = false, storageOK = true, audio = null;
let level = 0, ids = [], colourOf = [], history = [], selected = -1, viewChapter = 0;
let hint = null, rewindTo = null, restartArmed = null;
const els = new Map(), pegEls = [];

const chapterOf = i => Math.floor(i / PER_CHAPTER);
const unlocked = i => i === 0 || solvedLevels.has(i) || solvedLevels.has(i - 1);
const colours = () => ids.map(p => p.map(id => colourOf[id]));
const isSolved = () => core.solved(colours());
const colourName = id => COLOURS[colourOf[id]][0];
function say(text) { $('message').textContent = text; }

// ---- Saving -------------------------------------------------------------
let savedMoves = [];
try {
  const data = JSON.parse(store().getItem(KEY));
  if (data) {
    if (typeof data.solved === 'string') [...data.solved].forEach((ch, i) => { if (ch === '1' && i < LEVELS.length) solvedLevels.add(i); });
    if (typeof data.warnings === 'boolean') warnings = data.warnings;
    if (Number.isInteger(data.level) && data.level >= 0 && data.level < LEVELS.length && unlocked(data.level)) {
      level = data.level;
      if (Array.isArray(data.moves)) savedMoves = data.moves;
    }
  }
} catch { storageOK = false; }
function save() {
  const solved = Array.from({length: LEVELS.length}, (_, i) => solvedLevels.has(i) ? '1' : '0').join('').replace(/0+$/, '');
  try { store().setItem(KEY, JSON.stringify({solved, level, moves: history.map(h => [h.a, h.b]), warnings})); storageOK = true; } catch { storageOK = false; }
  $('saved').textContent = storageOK ? 'Your progress stays here when you leave.' : 'Saving isn’t available in this browser.';
}

// ---- Sound (off until asked for; muted during portal ads) ----------------
function tone(notes, gain = .05, type = 'sine') {
  if (!sound || adMuted) return;
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    audio.resume();
    notes.forEach(([frequency, delay, length = .35]) => {
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + delay;
      o.type = type; o.frequency.value = frequency;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .015); g.gain.exponentialRampToValueAtTime(.0008, t + length);
      o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + length + .05);
    });
  } catch { sound = false; updateSound(); }
}
const tick = () => tone([[330, 0, .12], [495, .03, .1]], .035, 'triangle');
const woundChime = () => tone([[587.33, 0], [880, .09, .5]]);
const finishChime = () => tone([[523.25, 0, .8], [659.25, .12, .8], [783.99, .24, .8], [1046.5, .38, 1.1]], .045);
function updateSound() { $('sound').textContent = sound ? 'Sound on' : 'Sound off'; $('sound').setAttribute('aria-pressed', String(sound)); }
function setMuted(on) { adMuted = on; }

// ---- Board ---------------------------------------------------------------
function buildBoard() {
  const board = core.decode(LEVELS[level]);
  colourOf = []; els.clear(); pegEls.length = 0;
  ids = board.map(peg => peg.map(c => {
    const id = colourOf.push(c) - 1;
    const el = document.createElement('span');
    el.className = 'bobbin';
    el.innerHTML = `<span class="thread${LIGHT.has(c) ? ' light' : ''}" style="--c:${COLOURS[c][1]}">${COLOURS[c][2]}</span>`;
    els.set(id, el);
    return id;
  }));
  $('board').replaceChildren(...ids.map((_, p) => {
    const peg = document.createElement('button');
    peg.className = 'peg';
    peg.innerHTML = '<span class="stack"></span>';
    peg.addEventListener('click', () => tap(p));
    pegEls.push(peg);
    return peg;
  }));
  const rows = ids.length > 7 ? 2 : 1;
  $('board').style.setProperty('--cols', Math.ceil(ids.length / rows));
  $('board').style.setProperty('--rows', rows);
}

// Places every bobbin, then slides the ones that moved from where they were.
function render(animate = true) {
  const before = animate ? new Map([...els].map(([id, el]) => [id, el.getBoundingClientRect()])) : null;
  const board = colours(), lift = selected >= 0 ? core.runLength(board[selected]) : 0;
  pegEls.forEach((peg, p) => {
    const stack = peg.firstChild;
    stack.replaceChildren(...ids[p].map(id => els.get(id)));
    ids[p].forEach((id, k) => els.get(id).classList.toggle('lifted', p === selected && k >= ids[p].length - lift));
    const done = core.isDone(board[p]);
    peg.classList.toggle('done', done);
    peg.classList.toggle('selected', p === selected);
    peg.classList.toggle('hint-from', !!hint && hint[0] === p);
    peg.classList.toggle('hint-to', !!hint && hint[1] === p);
    const names = ids[p].map(colourName);
    peg.setAttribute('aria-label', `Peg ${p + 1}: ${names.length ? names.join(', ') + ' on top' : 'empty'}${done ? ', finished' : ''}${p === selected ? ', lifted' : ''}`);
    peg.setAttribute('aria-pressed', String(p === selected));
  });
  if (before) {
    for (const [id, el] of els) {
      const was = before.get(id);
      el.style.transition = 'none';
      const now = el.getBoundingClientRect();
      const dx = was.left - now.left, dy = was.top - now.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) { el.style.transition = ''; continue; }
      el.style.transform = `translate(${dx}px,${dy}px)`;
      requestAnimationFrame(() => requestAnimationFrame(() => {
        el.style.transition = 'transform .26s cubic-bezier(.3,.7,.3,1)';
        el.style.transform = '';
        el.addEventListener('transitionend', () => { el.style.transition = ''; }, {once: true});
      }));
    }
  }
  const solved = isSolved();
  $('move-count').textContent = `${history.length} ${history.length === 1 ? 'move' : 'moves'}`;
  $('undo').disabled = !history.length || solved;
  $('restart').disabled = !history.length || solved;
  $('hint').disabled = solved;
  $('rewind').hidden = rewindTo === null || solved;
  if (rewindTo !== null) {
    const n = history.length - rewindTo;
    $('rewind').textContent = `⟲ Rewind ${n} ${n === 1 ? 'move' : 'moves'}`;
  }
}

function tap(p) {
  if (isSolved()) return;
  hint = null;
  const board = colours();
  if (selected < 0) {
    if (!ids[p].length) { say('That peg is empty. Lift a thread from another peg first.'); return; }
    if (core.isDone(board[p])) { say(`The ${colourName(ids[p][0])} peg is already finished.`); return; }
    selected = p;
    const n = core.runLength(board[p]);
    say(`Lifted ${n > 1 ? n + ' ' : ''}${colourName(ids[p].at(-1))}. Now tap where it should go.`);
    render(); tick();
    return;
  }
  if (p === selected) { selected = -1; say('Set it back down.'); render(); return; }
  const n = core.moveCount(board, selected, p);
  if (!n) {
    if (ids[p].length && !core.isDone(board[p])) {
      selected = p;
      say(`That spot didn’t fit, so you’re holding ${colourName(ids[p].at(-1))} now.`);
    } else {
      say(ids[p].length >= core.CAPACITY ? 'That peg is full.' : 'Threads go on an empty peg or on their own colour.');
    }
    render();
    return;
  }
  const from = selected;
  selected = -1;
  move(from, p, n);
}

function move(a, b, n) {
  ids[b].push(...ids[a].splice(-n));
  history.push({a, b, n});
  rewindTo = null;
  render();
  save();
  const board = colours();
  if (isSolved()) return finish();
  if (core.isDone(board[b])) { woundChime(); say(`The ${colourName(ids[b][0])} peg is finished.`); }
  else { tick(); say(history.length === 1 ? 'Nicely done. Keep going; undo is always free.' : ''); }
  checkTangle();
}

function undo() {
  if (!history.length || isSolved()) return;
  const {a, b, n} = history.pop();
  ids[a].push(...ids[b].splice(-n));
  selected = -1; hint = null;
  if (rewindTo !== null && history.length <= rewindTo) rewindTo = null;
  render(); save(); tick();
  say('One step back.');
  checkTangle();
}

function rewind() {
  if (rewindTo === null) return;
  while (history.length > rewindTo) {
    const {a, b, n} = history.pop();
    ids[a].push(...ids[b].splice(-n));
  }
  rewindTo = null; selected = -1; hint = null;
  render(); save(); tick();
  say('Back to a spot that can still be finished. Take another look.');
}

function boardAt(length) {
  let board = core.decode(LEVELS[level]);
  for (const {a, b} of history.slice(0, length)) board = core.applyMove(board, a, b);
  return board;
}
// The last point in this level's history that can still be finished.
function lastGoodPoint() {
  for (let h = history.length - 1; h >= 0; h--) if (!core.solve(boardAt(h), {limit: 40000}).unsolvable) return h;
  return 0;
}

// After each move: tell the player, gently, if the board can't be finished.
let tangleTimer = 0;
function checkTangle() {
  clearTimeout(tangleTimer);
  const stuck = !core.usefulMoves(colours()).length;
  if (!warnings && !stuck) return;
  tangleTimer = setTimeout(() => {
    if (isSolved()) return;
    if (!stuck && !core.solve(colours(), {limit: 40000}).unsolvable) return;
    rewindTo = lastGoodPoint();
    render(false);
    say(stuck ? 'No moves left. Rewind is free, and so is undo.' : 'Tangled: this board can’t be finished from here any more. Rewinding is free.');
  }, 60);
}

function showMove() {
  if (isSolved()) return;
  const result = core.solve(colours());
  if (result.unsolvable) {
    rewindTo = lastGoodPoint(); selected = -1; render(false);
    say('This board can’t be finished from here. Rewind to the last good spot; that one’s free.');
    return;
  }
  if (!result.path) { say('This one’s a real tangle. Try undoing a few moves.'); return; }
  const run = () => {
    hint = result.path[0]; selected = -1;
    render(false);
    const id = ids[hint[0]].at(-1);
    say(`Try moving ${colourName(id)} from peg ${hint[0] + 1} to peg ${hint[1] + 1}.`);
  };
  if (portal) portal.hint(run); else run();
}

function finish() {
  const first = !solvedLevels.has(level);
  solvedLevels.add(level);
  save();
  finishChime();
  if (portal) portal.complete();
  render(false);
  showDone(first);
  renderLevels();
}

function showDone(fresh = true) {
  const last = level === LEVELS.length - 1, chapterEnd = (level + 1) % PER_CHAPTER === 0;
  $('done-title').textContent = last ? 'Every spool is wound.' : chapterEnd ? `${CHAPTERS[chapterOf(level)]} basket, full.` : ['Neatly sorted.', 'All wound up.', 'Tidy as a drawer.', 'Every colour home.'][level % 4];
  $('done-text').textContent = last ? `All ${LEVELS.length} levels sorted. Thank you for staying a while.`
    : chapterEnd ? `Level ${level + 1} sorted in ${history.length} moves. Next up: the ${CHAPTERS[chapterOf(level) + 1]} basket.`
    : `Level ${level + 1} sorted${fresh ? ` in ${history.length} moves` : ''}.`;
  $('next').hidden = last;
  $('done-card').hidden = false;
  say('');
  if (!last) $('next').focus({preventScroll: true});
}

function startLevel(i, moves = []) {
  level = i; selected = -1; hint = null; rewindTo = null; history = [];
  buildBoard();
  for (const m of moves) {
    if (!Array.isArray(m) || !Number.isInteger(m[0]) || !Number.isInteger(m[1]) || m[0] < 0 || m[1] < 0 || m[0] >= ids.length || m[1] >= ids.length) break;
    const n = core.moveCount(colours(), m[0], m[1]);
    if (!n) break;
    ids[m[1]].push(...ids[m[0]].splice(-n));
    history.push({a: m[0], b: m[1], n});
  }
  $('done-card').hidden = true;
  $('chapter-label').textContent = `CHAPTER ${chapterOf(i) + 1} · ${CHAPTERS[chapterOf(i)].toUpperCase()}`;
  $('level-title').textContent = `Level ${i + 1}`;
  viewChapter = chapterOf(i);
  render(false); save(); renderLevels();
  if (isSolved()) { showDone(false); if (portal) portal.complete(); return; }
  say(history.length ? 'Welcome back. Your threads are where you left them.' : i === 0 ? 'Tap a peg to lift its top thread, then tap where it should go.' : `${ids.length - 2} colours to sort. No hurry.`);
  if (portal) portal.start();
  checkTangle();
}

function renderLevels() {
  const c = viewChapter, start = c * PER_CHAPTER, count = Math.min(PER_CHAPTER, LEVELS.length - start);
  $('chapter-name').textContent = CHAPTERS[c];
  $('chapter-prev').disabled = c === 0;
  $('chapter-next').disabled = (c + 1) * PER_CHAPTER >= LEVELS.length || !unlocked((c + 1) * PER_CHAPTER);
  let wound = 0;
  $('levels').replaceChildren(...Array.from({length: count}, (_, k) => {
    const i = start + k, b = document.createElement('button');
    b.textContent = i + 1;
    const done = solvedLevels.has(i);
    if (done) { wound++; b.classList.add('wound'); b.style.setProperty('--c', COLOURS[i % COLOURS.length][1]); }
    b.disabled = !unlocked(i);
    b.setAttribute('aria-label', `Level ${i + 1}${done ? ', sorted' : b.disabled ? ', locked' : ''}`);
    if (i === level) b.setAttribute('aria-current', 'true');
    b.onclick = () => { if (i !== level) startLevel(i); };
    return b;
  }));
  $('basket-count').textContent = `${wound} of ${count} wound`;
}

// ---- Controls --------------------------------------------------------------
$('undo').onclick = undo;
$('rewind').onclick = rewind;
$('hint').onclick = showMove;
$('restart').onclick = () => {
  if (!restartArmed) {
    $('restart').textContent = 'Tap again to start over';
    restartArmed = setTimeout(() => { restartArmed = null; $('restart').textContent = 'Start over'; }, 3000);
    return;
  }
  clearTimeout(restartArmed); restartArmed = null; $('restart').textContent = 'Start over';
  startLevel(level);
  say('A fresh start on the same level.');
};
$('next').onclick = () => {
  const go = () => startLevel(level + 1);
  if (portal) portal.next(go); else go();
};
$('chapter-prev').onclick = () => { viewChapter--; renderLevels(); };
$('chapter-next').onclick = () => { viewChapter++; renderLevels(); };
$('sound').onclick = () => { sound = !sound; updateSound(); tick(); };
$('warnings').checked = warnings;
$('warnings').onchange = () => { warnings = $('warnings').checked; save(); if (!warnings) { rewindTo = null; render(false); } else checkTangle(); };
document.addEventListener('keydown', e => {
  const target = e.target instanceof Element ? e.target : document.body;
  if (e.altKey || target.closest('summary,input,a')) return;
  const k = e.key.toLowerCase();
  if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); undo(); return; }
  if (e.ctrlKey || e.metaKey) return;
  if (k === 'z' || k === 'u') undo();
  else if (k === 'h') showMove();
  else if (k === 'escape' && selected >= 0) { selected = -1; render(); }
  else if (e.key.startsWith('Arrow') && target.classList.contains('peg')) {
    const p = pegEls.indexOf(target), cols = Number($('board').style.getPropertyValue('--cols'));
    const to = {ArrowLeft: p - 1, ArrowRight: p + 1, ArrowUp: p - cols, ArrowDown: p + cols}[e.key];
    if (to >= 0 && to < pegEls.length) { e.preventDefault(); pegEls[to].focus(); }
  }
});

if (portal) portal.attach({key: KEY, hintKey: () => `${KEY}:hints:${level}`, say, setMuted, isSolved});
startLevel(level, savedMoves);
