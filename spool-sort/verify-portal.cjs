// Checks the CrazyGames layer against a stand-in SDK: boot order, saves through
// the Data module, free and video hints, no midgame ads in the first session,
// one every few levels after that, muting, ad-block handling, and the no-SDK
// fallback. Adapted from sudoku-garden/verify-portal.cjs.
//   node spool-sort/verify-portal.cjs
'use strict';
const fs = require('fs'), vm = require('vm'), path = require('path'), assert = require('assert');
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const KEY = 'spool-sort-v1';

function makeElement(tag) {
  const el = {
    tag, children: [], style: {setProperty(k, v) { this[k] = String(v); }, getPropertyValue(k) { return this[k] || ''; }},
    dataset: {}, hidden: false, disabled: false, textContent: '', innerHTML: '', listeners: {}, classes: new Set(),
    classList: {toggle(c, on) { on ? el.classes.add(c) : el.classes.delete(c); }, add(c) { el.classes.add(c); }, contains(c) { return el.classes.has(c); }},
    setAttribute(k, v) { this[k] = v; }, append(...cs) { for (const c of cs) { this.children.push(c); if (c.tag === 'script') queue.push(c); } },
    replaceChildren(...cs) { this.children = cs; }, get firstChild() { return this.children[0] || (this.children[0] = makeElement('span')); },
    addEventListener(type, fn) { (this.listeners[type] ||= []).push(fn); }, click() { if (this.onclick) this.onclick(); (this.listeners.click || []).forEach(f => f()); },
    focus() {}, closest() { return null; }, getBoundingClientRect: () => ({left: 0, top: 0}),
  };
  return el;
}
let queue = [];

async function run({environment = 'crazygames', sdkPresent = true, adResult = 'finish', saved = {}} = {}) {
  const log = [], elements = {}, store = {...saved}, browserStore = {};
  queue = [];
  const get = id => elements[id] ||= makeElement('div');
  const sdk = {
    environment,
    async init() { log.push('init'); },
    data: {getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }},
    game: {
      settings: {muteAudio: false},
      loadingStart: () => log.push('loadingStart'), loadingStop: () => log.push('loadingStop'),
      gameplayStart: () => log.push('gameplayStart'), gameplayStop: () => log.push('gameplayStop'),
      addSettingsChangeListener: fn => { sdk.listener = fn; },
    },
    ad: {requestAd(type, cb) {
      log.push(`ad:${type}`);
      if (adResult === 'finish') { cb.adStarted(); log.push(`muted:${context.probe('adMuted')}`); cb.adFinished(); }
      else cb.adError({code: adResult, message: adResult});
    }},
  };
  const context = {
    console, Math, Array, JSON, Number, String, Set, Map, Promise, Date, Error, setTimeout, clearTimeout,
    requestAnimationFrame: fn => fn(),
    document: {readyState: 'complete', body: makeElement('body'), head: makeElement('head'),
      getElementById: get, createElement: makeElement, addEventListener() {}},
    localStorage: {getItem: k => browserStore[k] ?? null, setItem: (k, v) => { browserStore[k] = v; }},
    window: {addEventListener() {}},
  };
  context.window.localStorage = context.localStorage;
  if (sdkPresent) context.window.CrazyGames = {SDK: sdk};
  vm.createContext(context);
  context.probe = expr => vm.runInContext(expr, context);
  vm.runInContext(read('portal.js'), context);
  for (let i = 0; i < 20; i++) {
    await new Promise(r => setImmediate(r));
    while (queue.length) {
      const s = queue.shift();
      vm.runInContext(read(s.src), context);
      s.onload();
    }
  }
  const t = {log, store, browserStore, get, sdk, run: s => vm.runInContext(s, context)};
  // Plays the current level to the end with the solver's own moves.
  t.solve = () => t.run('core.solve(colours()).path.forEach(([a,b])=>{pegEls[a].click();pegEls[b].click();})');
  return t;
}

(async () => {
  // 1. Boot order: gameplay starts after loading stops; saves go through the SDK.
  let t = await run();
  assert.deepEqual(t.log, ['init', 'loadingStart', 'loadingStop', 'gameplayStart']);
  assert(t.store[KEY], 'saves go through SDK data');
  assert.equal(t.store[`${KEY}:sessions`], '1');
  assert.equal(Object.keys(t.browserStore).length, 0, 'no direct localStorage use');
  assert.equal(t.get('hint').textContent, 'Show a move · 3 free');

  // 2. Three free hints, then an optional video, then a cooldown. Undo stays free.
  for (let i = 0; i < 3; i++) t.get('hint').onclick();
  assert(!t.log.includes('ad:rewarded'));
  assert.match(t.get('message').textContent, /^Try moving/);
  assert.equal(t.get('hint').textContent, '▶ Show a move · short video');
  t.get('hint').onclick();
  assert.deepEqual(t.log.slice(-4), ['gameplayStop', 'ad:rewarded', 'muted:true', 'gameplayStart']);
  assert.equal(t.run('adMuted'), false, 'unmuted after the ad');
  t.get('hint').onclick();
  assert.equal(t.log.filter(x => x === 'ad:rewarded').length, 1, 'cooldown blocks a second video at once');
  assert.match(t.get('message').textContent, /next video hint/);

  // 3. First session: finishing levels never shows a midgame ad.
  for (let i = 0; i < 4; i++) {
    t.solve();
    assert.equal(t.log.at(-1), 'gameplayStop', 'gameplay stops on a finished level');
    assert.equal(t.get('done-card').hidden, false);
    t.get('next').onclick();
    assert.equal(t.log.at(-1), 'gameplayStart', 'next level starts gameplay');
  }
  assert(!t.log.includes('ad:midgame'), 'no midgame ads in the first session');
  assert.equal(t.run('level'), 4);
  assert.equal(t.get('hint').textContent, 'Show a move · 3 free', 'each level brings fresh free hints');

  // 4. A later session: one midgame ad every third level, muted, between levels only.
  t = await run({saved: {[`${KEY}:sessions`]: '1'}});
  const ads = () => t.log.filter(x => x === 'ad:midgame').length;
  for (let i = 0; i < 6; i++) { t.solve(); t.get('next').onclick(); }
  assert.equal(ads(), 2);
  const at = t.log.indexOf('ad:midgame');
  assert.equal(t.log[at - 1], 'gameplayStop', 'ad only after the level is over');
  assert.equal(t.log[at + 1], 'muted:true');

  // 5. Ad blocker: no reward, a notice, and the next level still opens.
  t = await run({adResult: 'adblock', saved: {[`${KEY}:sessions`]: '4', [`${KEY}:hints:0`]: '3'}});
  t.get('hint').onclick();
  assert.match(t.get('message').textContent, /ad blocker/);
  for (let i = 0; i < 3; i++) { t.solve(); t.get('next').onclick(); }
  assert.equal(t.run('level'), 3);

  // 6. A finished level on return is a break, not gameplay; the saved board is restored.
  t = await run();
  t.solve();
  const done = t.store[KEY];
  t = await run({saved: {[KEY]: done}});
  assert(!t.log.includes('gameplayStart'));
  assert.equal(t.get('done-card').hidden, false);

  // 7. Hacked or stale saves are ignored rather than crashing.
  t = await run({saved: {[KEY]: JSON.stringify({solved: '', level: 200, moves: [[9, 99], 'x']})}});
  assert.equal(t.run('level'), 0, 'locked level is not opened');
  t = await run({saved: {[KEY]: JSON.stringify({solved: '1', level: 1, moves: [[0, 0], [5, 2]]})}});
  assert.equal(t.run('history.length'), 0, 'illegal saved moves are dropped');

  // 8. Site mute silences the game.
  t = await run();
  t.sdk.listener({muteAudio: true});
  assert.equal(t.run('adMuted'), true);

  // 9. Off-portal (SDK "disabled" or missing): no ads, unlimited hints, browser saves.
  for (const opts of [{environment: 'disabled'}, {sdkPresent: false}]) {
    t = await run(opts);
    for (let i = 0; i < 6; i++) t.get('hint').onclick();
    assert.equal(t.get('hint').textContent, 'Show a move');
    for (let i = 0; i < 4; i++) { t.solve(); t.get('next').onclick(); }
    assert(!t.log.some(x => x.startsWith('ad:') || x.startsWith('gameplay')));
    assert(t.browserStore[KEY]);
  }

  console.log('Portal layer verified: boot order, SDK saves, free/video hints, cooldown, no first-session midgames, one midgame per 3 levels after, muting, ad-block notice, save validation, off-portal fallback.');
})().catch(e => { console.error(e); process.exit(1); });
