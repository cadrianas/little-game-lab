'use strict';
(function () {
  const Core = window.MysteryCore, Art = window.MysteryArt, CASES = window.MYSTERY_CASES;
  const $ = id => document.getElementById(id), KEY = 'milo-mystery:v1';
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const name = id => Art.ANIMALS[id].name;
  const AT = {'Orchard': 'in the orchard', 'Meadow': 'in the meadow', 'Veg patch': 'in the veg patch', 'Herb bed': 'in the herb bed', 'Fern corner': 'in the fern corner',
    'Lawn': 'on the lawn', 'Rose walk': 'on the rose walk', 'Pond bank': 'on the pond bank', 'Woodpile': 'over at the woodpile', 'Beehives': 'over at the beehives'};

  // ---------- saving ----------
  let save = {cases: {}, sound: false, seenHelp: false};
  try { const stored = JSON.parse(localStorage.getItem(KEY)); if (stored && typeof stored.cases === 'object') save = {...save, ...stored}; } catch (_) { /* start fresh */ }
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (_) { $('message').textContent = 'This browser isn’t saving your progress.'; } };
  const record = id => save.cases[id] || {};

  // ---------- sound ----------
  let audio;
  function play(notes, gap = .09) {
    if (!save.sound) return;
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    audio.resume();
    notes.forEach((f, i) => {
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * gap;
      o.type = 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.09, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + .45);
      o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .5);
    });
  }

  // ---------- what the animals say ----------
  const THE = {T: 'a tree', W: 'the pond', C: 'some flowerpots', B: 'a bench', F: 'some flowers', S: 'a tree stump'};
  function sentence(c, clue) {
    const other = typeof clue.arg === 'number' ? name(c.cast[clue.arg]) : '';
    switch (clue.type) {
      case 'on': return {B: 'I was on a bench.', F: 'I was standing in the flowers.', S: 'I was on a tree stump.'}[clue.arg];
      case 'beside': return `I was beside ${THE[clue.arg]}.`;
      case 'notBeside': return `I wasn’t beside ${{T: 'a tree', W: 'the pond', F: 'any flowers'}[clue.arg]}.`;
      case 'area': return `I was ${AT[c.names[clue.arg]]}.`;
      case 'edge': return 'I was right at the edge of the garden.';
      case 'notEdge': return 'I wasn’t at the edge of the garden.';
      case 'besidePaw': return 'I was beside one of Milo’s paw prints.';
      case 'row': return `I was in the same row as ${other}.`;
      case 'col': return `I was in the same column as ${other}.`;
      case 'above': return `I was in a higher row than ${other}.`;
      case 'below': return `I was in a lower row than ${other}.`;
      case 'left': return `I was further left than ${other}.`;
      case 'right': return `I was further right than ${other}.`;
      case 'nextTo': return `${other} was right beside me.`;
      case 'smell': return `I could smell ${other} from where I was.`;
      case 'noSmell': return `I couldn’t smell ${other} from where I was.`;
    }
  }
  const says = (c, who) => c.clues.filter(k => k.who === who).map(k => sentence(c, k)).join(' ');

  // ---------- state for the open case ----------
  let index = 0, c, g, answer, state, selected, tool, line, flagged, hinted, cursor, busy = false;
  const blank = () => ({placed: Array(g.count).fill(null), maybe: Array.from({length: g.count}, () => []), empty: []});
  const list = (items, end = 'and') => items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} ${end} ${items[items.length - 1]}`;
  const say = text => { $('message').textContent = text; };
  const phase = () => record(c.id).done ? 'done' : Core.solved(g, state.placed) ? 'accuse' : 'place';

  function persist(extra = {}) {
    save.cases[c.id] = {hints: 0, wrong: 0, ...record(c.id), placed: state.placed, maybe: state.maybe, empty: state.empty, ...extra};
    store();
  }
  const valid = r => r.placed && r.placed.length === g.count && r.placed.every(x => x === null || g.stand.includes(x));

  function open(i) {
    index = i; c = CASES[i]; g = Core.prepare(c); answer = Core.deduce(g).spots;
    const r = record(c.id);
    state = {...blank(), history: []};
    if (valid(r)) { state.placed = r.placed.slice(); state.maybe = (r.maybe || state.maybe).map(m => m.slice()); state.empty = (r.empty || []).slice(); }
    selected = Math.max(0, state.placed.indexOf(null)); tool = 'place'; line = null; flagged = []; hinted = -1; cursor = g.stand[0]; busy = false;
    $('book').hidden = true; $('play').hidden = false; $('lab').hidden = true; $('to-book').hidden = false;
    $('title').textContent = c.title;
    $('rules').innerHTML = [
      'One animal was in each part of the garden.',
      '“Beside” means up, down, left or right. Diagonals don’t count.',
      'Scent travels in straight lines until a tree, the pond or flowerpots stop it. Other animals and the lines between areas don’t.',
      'A paw print’s number is how many animals Milo can smell from there. Tap it to see where he can smell.',
      `Only one animal can be smelled from ${c.sceneName}. That’s who did it.`
    ].map(t => `<li>${t}</li>`).join('');
    drawBoard(); render(); greet(); scrollTo(0, 0);
    if (!r.placed) story();
  }
  function greet() {
    const p = phase();
    if (p === 'done') say(`Case closed. It was ${name(c.cast[Core.culprit(g, answer)])}.`);
    else if (p === 'accuse') say(`Everything fits. Now, who did it? Work out who Milo can smell from ${c.sceneName}, then tap that animal.`);
    else if (state.placed.every(x => x === null)) say('Choose an animal, then tap the square where you think it was.');
    else say('');
  }

  // ---------- board ----------
  let cells = [];
  function drawBoard() {
    const board = $('board'); board.innerHTML = ''; board.style.setProperty('--n', g.n); cells = [];
    for (let r = 0; r < g.n; r++) {
      const row = document.createElement('div'); row.setAttribute('role', 'row'); row.className = 'row';
      for (let k = 0; k < g.n; k++) {
        const i = r * g.n + k, b = document.createElement('button'), id = g.areas[i];
        b.type = 'button'; b.setAttribute('role', 'gridcell'); b.dataset.i = i;
        const wall = (dr, dk) => { const rr = r + dr, kk = k + dk; return rr >= 0 && kk >= 0 && rr < g.n && kk < g.n && g.areas[rr * g.n + kk] !== id; };
        b.className = `cell a${g.areaIds.indexOf(id)}${wall(-1, 0) ? ' wt' : ''}${wall(0, 1) ? ' wr' : ''}${wall(1, 0) ? ' wb' : ''}${wall(0, -1) ? ' wl' : ''}`;
        b.onclick = () => tap(i);
        row.append(b); cells.push(b);
      }
      board.append(row);
    }
    // Area names sit across the first two free squares side by side.
    for (const id of g.areaIds) {
      let best = null;
      for (let i = 0; i < g.areas.length; i++) {
        if (g.areas[i] !== id || g.col(i) === g.n - 1 || g.areas[i + 1] !== id) continue;
        const busyness = [i, i + 1].filter(x => g.map[x] !== '.' || g.sniffs.some(s => s.cell === x)).length;
        if (!best || busyness < best.busyness) best = {i, busyness};
      }
      const tag = document.createElement('span'); tag.className = 'area-name'; tag.textContent = c.names[id];
      tag.style.setProperty('--r', g.row(best.i)); tag.style.setProperty('--c', g.col(best.i)); tag.setAttribute('aria-hidden', 'true');
      board.append(tag);
    }
  }

  const describe = i => {
    const s = g.sniffs.find(x => x.cell === i), at = state.placed.indexOf(i), kind = {...Core.SOLID, ...Core.STAND}[g.map[i]];
    const what = i === g.scene ? c.sceneName : s ? `paw print, ${s.count}` : kind;
    const maybe = state.maybe.map((m, w) => (m.includes(i) && state.placed[w] === null ? name(c.cast[w]) : '')).filter(Boolean);
    return `Row ${g.row(i) + 1}, column ${g.col(i) + 1}, ${c.names[g.areas[i]]}, ${what}${at >= 0 ? `, ${name(c.cast[at])} is here` : ''}${maybe.length ? `, maybe ${list(maybe)}` : ''}${state.empty.includes(i) ? ', nobody' : ''}`;
  };

  function render() {
    const p = phase(), seen = line === null ? null : g.lines[line];
    const badPaws = flagged.filter(f => f.kind === 'sniff').map(f => f.cell), badNotes = flagged.filter(f => f.kind === 'note').map(f => f.who);
    const crowded = Core.problems(g, state.placed).filter(f => f.kind === 'area').map(f => f.id);
    cells.forEach((b, i) => {
      const s = g.sniffs.find(x => x.cell === i), at = state.placed.indexOf(i);
      let html = '';
      if (i === g.scene) html += Art.svg(Art.SCENES[c.scene], 'thing scene-art');
      else if (s) html += Art.svg(Art.THINGS.paw, 'thing paw') + `<b>${s.count}</b>`;
      else if (g.map[i] !== '.') html += Art.svg(Art.THINGS[g.map[i]], `thing t-${g.map[i]}`);
      if (at >= 0) html += Art.face(c.cast[at]);
      else {
        const m = state.maybe.map((x, w) => (x.includes(i) && state.placed[w] === null ? w : -1)).filter(w => w >= 0);
        if (m.length) html += `<span class="maybes">${m.map(w => Art.face(c.cast[w])).join('')}</span>`;
        else if (state.empty.includes(i)) html += '<span class="nobody">×</span>';
      }
      b.innerHTML = html;
      const full = s && Core.smelledFrom(g, i, state.placed).length === s.count && state.placed.some(x => x !== null) && s.count > 0;
      b.classList.toggle('lit', !!seen && (seen.has(i) || i === line));
      b.classList.toggle('dim', !!seen && !seen.has(i) && i !== line);
      b.classList.toggle('met', !!full);
      b.classList.toggle('bad', badPaws.includes(i) || (i === g.scene && flagged.some(f => f.kind === 'scene')) || (at >= 0 && crowded.includes(g.areas[i])));
      b.classList.toggle('mine', at >= 0 && at === selected && p === 'place');
      b.classList.toggle('scene', i === g.scene); b.classList.toggle('call', i === g.scene && p === 'accuse');
      b.tabIndex = i === cursor ? 0 : -1;
      b.setAttribute('aria-label', describe(i));
    });
    const chip = (id, w) => `<button type="button" data-w="${w}" aria-pressed="${p === 'place' && w === selected}" class="chip${state.placed[w] !== null ? ' used' : ''}${badNotes.includes(w) ? ' bad' : ''}${hinted === w ? ' hinted' : ''}" aria-label="${name(id)} the ${Art.ANIMALS[id].kind}${state.placed[w] !== null ? ', placed' : ''}">${Art.face(id)}<span>${name(id)}</span></button>`;
    $('tray').innerHTML = c.cast.map(chip).join('');
    $('tray').style.setProperty('--count', g.count);
    $('bubble').innerHTML = p === 'place' ? `<strong>${name(c.cast[selected])} the ${Art.ANIMALS[c.cast[selected]].kind}</strong> “${says(c, selected)}”` : '';
    $('bubble').hidden = p !== 'place';
    $('notes').innerHTML = c.cast.map((id, w) => `<li><button type="button" data-w="${w}" aria-pressed="${p === 'place' && w === selected}" class="note${state.placed[w] !== null ? ' used' : ''}${badNotes.includes(w) ? ' bad' : ''}${hinted === w ? ' hinted' : ''}">${Art.face(id)}<span><strong>${name(id)} <small>${Art.ANIMALS[id].kind}</small></strong><q>${says(c, w)}</q></span></button></li>`).join('');
    document.querySelectorAll('#tray [data-w], #notes [data-w]').forEach(b => { b.onclick = () => choose(Number(b.dataset.w)); });
    document.querySelectorAll('[data-tool]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.tool === tool); b.disabled = p !== 'place'; });
    $('undo').disabled = !state.history.length || p === 'done';
    $('hint').disabled = p !== 'place';
    $('clear').textContent = p === 'done' ? 'Play again' : 'Clear';
    $('play').dataset.phase = p;
  }

  // ---------- moves ----------
  function choose(w) {
    if (busy) return;
    if (phase() === 'accuse') return accuse(w);
    if (phase() === 'done') return;
    selected = w; line = null; render();
    // The notes list redraws, so give focus back to the same animal.
    const again = document.querySelector(`${$('tray').offsetParent ? '#tray' : '#notes'} [data-w="${w}"]`);
    if (again && document.activeElement === document.body) again.focus({preventScroll: true});
  }
  function change(edit) {
    state.history.push(JSON.stringify([state.placed, state.maybe, state.empty]));
    if (state.history.length > 60) state.history.shift();
    edit(); line = null; flagged = []; hinted = -1; persist();
  }
  function tap(i) {
    if (busy) return;
    cursor = i;
    const at = state.placed.indexOf(i), p = phase(), paw = g.sniffs.find(s => s.cell === i);
    if (paw || i === g.scene) {
      line = line === i ? null : i;
      if (line === null) greet();
      else if (paw) {
        const got = Core.smelledFrom(g, i, state.placed).length;
        say(paw.count === 0 ? 'Milo can’t smell anybody from here, so the lit squares were empty.'
          : `Milo can smell ${paw.count === 1 ? 'one animal' : `${paw.count} animals`} from here, somewhere in the lit squares.${got ? ` You’ve put ${got} there.` : ''}`);
      }
      else say(`Milo can smell exactly one animal from ${c.sceneName}. That’s who did it.`);
      return render();
    }
    if (p === 'accuse') { if (at >= 0) accuse(at); return; }
    if (p === 'done') return;
    if (at >= 0 && at !== selected) { selected = at; line = null; say(`${name(c.cast[at])} is here. Tap another square to move, or tap again to pick up.`); return render(); }
    if (Core.SOLID[g.map[i]]) { say(`Nobody was ${{T: 'up a tree', W: 'in the pond', C: 'in the flowerpots'}[g.map[i]]}.`); return; }
    if (at === selected) { change(() => { state.placed[selected] = null; }); play([330]); say(''); return render(); }
    if (tool === 'maybe') {
      if (state.placed[selected] !== null) { say(`${name(c.cast[selected])} is already on the map. Pick another animal, or tap ${name(c.cast[selected])} to pick up.`); return; }
      change(() => { const m = state.maybe[selected], k = m.indexOf(i); if (k >= 0) m.splice(k, 1); else m.push(i); state.empty = state.empty.filter(x => x !== i); });
      say(''); return render();
    }
    if (tool === 'empty') { change(() => { state.empty = state.empty.includes(i) ? state.empty.filter(x => x !== i) : [...state.empty, i]; }); say(''); return render(); }
    put(selected, i);
  }
  function put(w, i) {
    change(() => { state.placed[w] = i; state.empty = state.empty.filter(x => x !== i); });
    play([523]);
    const next = state.placed.indexOf(null), wrong = Core.problems(g, state.placed), crowd = wrong.find(f => f.kind === 'area');
    selected = next >= 0 ? next : w;
    if (crowd) say(`${list(crowd.animals.map(a => name(c.cast[a])))} are both ${AT[c.names[crowd.id]]}. There was only one animal in each part.`);
    else if (next < 0 && wrong.length) {
      say(`Not quite. ${wrong.length === 1 ? 'One thing doesn’t' : `${wrong.length} things don’t`} fit yet. `);
      const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Show me'; b.onclick = () => { flagged = wrong; say(`${explain(wrong)} ${wrong.length === 1 ? 'doesn’t' : 'don’t'} fit.`); render(); };
      $('message').append(b);
    } else if (next < 0) { play([392, 494, 587]); greet(); }
    else say('');
    render();
  }
  const upper = t => t[0].toUpperCase() + t.slice(1);
  const reason = f => f.kind === 'note' ? `${name(c.cast[f.who])}’s note` : f.kind === 'sniff' ? `the paw print marked ${g.sniffs.find(s => s.cell === f.cell).count}` : f.kind === 'scene' ? `the scent at ${c.sceneName}` : 'one animal in each part';
  const explain = items => upper(list([...new Set(items.map(reason))]));

  function hint() {
    if (phase() !== 'place' || busy) return;
    const count = () => persist({hints: (record(c.id).hints || 0) + 1});
    const off = state.placed.findIndex((x, w) => x !== null && x !== answer[w]);
    line = null; flagged = [];
    if (off >= 0) { selected = off; hinted = off; count(); say(`${name(c.cast[off])} isn’t in the right place yet. Try another square.`); return render(); }
    const h = Core.hint(g, state.placed);
    if (hinted === h.who) { count(); put(h.who, h.cell); if (phase() === 'place') say(`${name(c.cast[h.who])} was ${AT[c.names[g.areas[h.cell]]]}.`); return render(); }
    selected = h.who; hinted = h.who; tool = 'place'; count();
    say(`You can work out ${name(c.cast[h.who])} now. Use ${list([...new Set(h.why.map(reason))])}. Press Hint again to be shown.`);
    render();
  }

  // ---------- ending ----------
  const wait = ms => new Promise(done => setTimeout(done, ms));
  async function accuse(w) {
    if (w !== Core.culprit(g, state.placed)) {
      persist({wrong: (record(c.id).wrong || 0) + 1}); play([247]);
      line = g.scene; render(); say(`Milo sniffs around ${c.sceneName} and shakes his head. ${name(c.cast[w])}’s scent doesn’t reach here. Follow the lit squares.`);
      return;
    }
    busy = true; line = null; render(); say('Milo has the scent…');
    const from = g.scene, to = state.placed[w];
    const dr = Math.sign(g.row(to) - g.row(from)), dk = Math.sign(g.col(to) - g.col(from)), here = c.id;
    for (let x = from + dr * g.n + dk; ; x += dr * g.n + dk) {
      const p = document.createElement('span'); p.className = 'trail'; p.innerHTML = Art.svg(Art.THINGS.paw); p.style.setProperty('--turn', `${Math.atan2(dk, -dr)}rad`);
      cells[x].append(p); play([440 + 40 * Math.abs(g.row(x) - g.row(from) + g.col(x) - g.col(from))]);
      if (!calm.matches) await wait(330);
      if (c.id !== here || $('play').hidden) return;
      if (x === to) break;
    }
    cells[to].classList.add('found'); play([523, 659, 784, 1047]);
    await wait(calm.matches ? 0 : 650);
    if (c.id !== here || $('play').hidden) return;
    busy = false; persist({done: true}); render(); greet(); ending();
  }
  function ending() {
    const who = c.cast[Core.culprit(g, answer)], last = index === CASES.length - 1, r = record(c.id);
    show(`<div class="reveal"><img src="milo-paw.webp" width="720" height="720" alt="Milo holding up a paw">${Art.face(who)}</div>
      <h2 id="dialog-title">It was ${name(who)}.</h2><p>${c.ending}</p>
      <fieldset class="rate"><legend>How was that case?</legend>${['Too easy', 'Just right', 'Too hard'].map(t => `<button type="button" aria-pressed="${r.rating === t}">${t}</button>`).join('')}</fieldset>
      <div class="dialog-acts"><button type="button" class="primary" data-go>${last ? 'Back to the case book' : 'Next case'}</button><button type="button" data-close>Look at the garden</button></div>`);
    document.querySelectorAll('.rate button').forEach(b => { b.onclick = () => { persist({rating: b.textContent}); document.querySelectorAll('.rate button').forEach(x => x.setAttribute('aria-pressed', x === b)); }; });
    $('dialog-body').querySelector('[data-go]').onclick = () => { $('dialog').close(); if (last) book(); else open(index + 1); };
  }

  // ---------- dialogs ----------
  function show(html) {
    $('dialog-body').innerHTML = html;
    $('dialog-body').querySelectorAll('[data-close]').forEach(b => { b.onclick = () => $('dialog').close(); });
    if (!$('dialog').open) $('dialog').showModal();
    $('dialog').scrollTop = 0;
  }
  function story() {
    show(`<div class="story-art">${Art.svg(Art.SCENES[c.scene])}</div><p class="case-no">Case ${index + 1}</p><h2 id="dialog-title">${c.title}</h2><p>${c.intro}</p>
      <div class="cast">${c.cast.map(id => `<span>${Art.face(id)}${name(id)}</span>`).join('')}</div>
      <div class="dialog-acts"><button type="button" class="primary" data-start>${record(c.id).placed ? 'Back to the garden' : 'Start sniffing'}</button></div>`);
    $('dialog-body').querySelector('[data-start]').onclick = () => { $('dialog').close(); if (!record(c.id).placed) persist(); if (!save.seenHelp) help(); };
  }
  function help() {
    save.seenHelp = true; store();
    show(`<h2 id="dialog-title">How to solve a case</h2>
      <ol class="how">
        <li>${Art.face('pip')}<span><strong>Put everyone where they were.</strong> Each animal says something about where it was, and it’s always true. There was one animal in each part of the garden.</span></li>
        <li>${Art.svg(Art.THINGS.paw, 'gold')}<span><strong>Use Milo’s nose.</strong> A paw print’s number is how many animals he can smell from that square. Scent goes straight up, down, left and right.</span></li>
        <li>${Art.svg(Art.THINGS.T)}<span><strong>Mind what’s in the way.</strong> Trees, the pond and flowerpots stop a scent, and nobody can stand on them. Other animals and the lines between areas don’t stop it.</span></li>
        <li>${Art.svg(Art.SCENES[c ? c.scene : 'hole'])}<span><strong>Name who did it.</strong> When everyone is in place, only one animal can be smelled from the scene.</span></li>
      </ol>
      <p class="fine">Use Maybe and Nobody to jot down ideas. Hints are free, and there’s no timer.</p>
      <div class="dialog-acts"><button type="button" class="primary" data-close>Got it</button></div>`);
  }

  // ---------- case book ----------
  function book() {
    $('play').hidden = true; $('book').hidden = false; $('lab').hidden = false; $('to-book').hidden = true; busy = false;
    const done = CASES.filter(x => record(x.id).done).length, next = CASES.findIndex(x => !record(x.id).done);
    $('tally').textContent = `${done} of ${CASES.length} closed`;
    $('continue').textContent = next < 0 ? 'Read the last case again' : done || record(CASES[next].id).placed ? `Carry on with case ${next + 1}` : 'Open the first case';
    $('continue').onclick = () => open(next < 0 ? CASES.length - 1 : next);
    $('cases').innerHTML = CASES.map((x, i) => {
      const r = record(x.id), status = r.done ? 'Closed' : r.placed && r.placed.some(p => p !== null) ? 'Started' : `${x.cast.length} animals`;
      return `<li><button type="button" class="${r.done ? 'closed' : ''}">${Art.svg(Art.SCENES[x.scene])}<span><strong>${x.title}</strong><small>Case ${i + 1} · ${status}</small></span></button></li>`;
    }).join('');
    document.querySelectorAll('#cases button').forEach((b, i) => { b.onclick = () => open(i); });
    scrollTo(0, 0);
  }
  $('copy').onclick = async () => {
    const lines = CASES.map((x, i) => { const r = record(x.id); return `${i + 1}. ${x.title} ${r.done ? `closed, ${r.hints || 0} hints, ${r.wrong || 0} wrong guesses${r.rating ? `, ${r.rating.toLowerCase()}` : ''}` : r.placed ? `not finished, ${r.hints || 0} hints` : 'not opened'}`; });
    try { await navigator.clipboard.writeText(`Milo Investigates playtest\n${lines.join('\n')}`); $('copied').textContent = 'Copied. Paste it into a message.'; }
    catch (_) { $('copied').textContent = 'Copying was blocked by this browser.'; }
  };

  // ---------- controls ----------
  $('to-book').onclick = book;
  $('story').onclick = story;
  $('help').onclick = help;
  $('hint').onclick = hint;
  $('undo').onclick = () => { if (busy || !state.history.length) return; [state.placed, state.maybe, state.empty] = JSON.parse(state.history.pop()); line = null; flagged = []; hinted = -1; persist(); say(''); render(); };
  $('clear').onclick = () => {
    if (busy) return;
    if (phase() === 'done') { state = {...blank(), history: []}; persist({done: false}); selected = 0; greet(); return render(); }
    change(() => Object.assign(state, blank())); selected = 0; say('Cleared. Undo brings it back.'); render();
  };
  document.querySelectorAll('[data-tool]').forEach(b => { b.onclick = () => { tool = b.dataset.tool; say({place: '', maybe: `Tap squares where ${name(c.cast[selected])} might have been.`, empty: 'Tap squares where nobody could have been.'}[tool]); render(); }; });
  const drawSound = () => { $('sound').textContent = save.sound ? 'Sound on' : 'Sound off'; $('sound').setAttribute('aria-pressed', save.sound); };
  $('sound').onclick = () => { save.sound = !save.sound; store(); drawSound(); play([523, 659]); };
  $('dialog').addEventListener('click', e => { if (e.target === $('dialog')) $('dialog').close(); });
  $('dialog').addEventListener('close', () => { if (c && !$('play').hidden && !record(c.id).placed) { persist(); if (!save.seenHelp) help(); } });
  document.addEventListener('keydown', e => {
    if ($('play').hidden || $('dialog').open || e.metaKey || e.ctrlKey || e.altKey) return;
    const move = {ArrowUp: -g.n, ArrowDown: g.n, ArrowLeft: -1, ArrowRight: 1}[e.key];
    if (move && document.activeElement.closest('#board')) {
      const k = g.col(cursor) + (Math.abs(move) === 1 ? move : 0), to = cursor + move;
      if (k < 0 || k >= g.n || to < 0 || to >= g.n * g.n) return;
      e.preventDefault(); cells[cursor].tabIndex = -1; cursor = to; cells[to].tabIndex = 0; cells[to].focus();
    } else if (e.key >= '1' && Number(e.key) <= g.count) choose(Number(e.key) - 1);
    else if (e.key === 'z') $('undo').click();
    else if (e.key === 'h') hint();
    else if ('pmn'.includes(e.key)) document.querySelector(`[data-tool=${{p: 'place', m: 'maybe', n: 'empty'}[e.key]}]`).click();
  });
  drawSound(); book();
})();
