// Checks the CrazyGames layer against a mocked SDK: boot order, saves through
// the Data module, free and video hints, midgame ads between gardens, muting,
// ad-block handling, and the no-SDK fallback.
//   node sudoku-garden/verify-portal.cjs
'use strict';
const fs = require('fs'), vm = require('vm'), path = require('path'), assert = require('assert');
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8');

async function run({environment = 'crazygames', sdkPresent = true, adResult = 'finish', date = '2026-09-12', mode = 'morning', saved = {}} = {}) {
  const log = [], elements = {}, store = {...saved}, browserStore = {};
  const el = (tag) => ({tag, children: [], classList: {toggle() {}}, style: {}, dataset: {}, hidden: false, textContent: '',
    setAttribute(k, v) { this[k] = v; }, append(c) { this.children.push(c); if (c.tag === 'script') queue.push(c); },
    prepend() {}, after() {}, addEventListener() {}, focus() {}, closest() { return false; }});
  const get = id => elements[id] ||= el('div');
  const queue = [];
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
      if (adResult === 'finish') { cb.adStarted(); log.push(`muted:${context.adMutedProbe()}`); cb.adFinished(); }
      else cb.adError({code: adResult, message: adResult});
    }},
  };
  const context = {
    console, Math, Array, JSON, Number, String, URL, URLSearchParams, Promise, Date, Error,
    document: {readyState: 'complete', body: Object.assign(el('body'), {dataset: {mode}}), head: el('head'),
      querySelector: get, querySelectorAll: () => [], getElementById: get, createElement: el, addEventListener() {}, hidden: false},
    localStorage: {getItem: k => browserStore[k] ?? null, setItem: (k, v) => { browserStore[k] = v; }},
    window: {location: {search: '?date=' + date, href: 'http://localhost/index.html?date=' + date, assign: url => log.push('navigate:' + new URL(url).searchParams.get('date'))},
      matchMedia: () => ({matches: false, addEventListener() {}}), addEventListener() {}, confirm: () => true},
  };
  context.window.localStorage = context.localStorage;
  if (sdkPresent) context.window.CrazyGames = {SDK: sdk};
  vm.createContext(context);
  context.adMutedProbe = () => vm.runInContext('adMuted', context);
  vm.runInContext(read('portal.js'), context);
  // Drive the script loader: each appended <script> runs, then fires onload.
  for (let i = 0; i < 20; i++) {
    await new Promise(r => setImmediate(r));
    while (queue.length) { const s = queue.shift(); vm.runInContext(read(s.src), context); s.onload(); }
  }
  return {log, store, browserStore, get, run: s => vm.runInContext(s, context), sdk};
}

(async () => {
  // 1. Boot order and Data-module saves.
  let t = await run();
  assert.deepEqual(t.log, ['init', 'loadingStart', 'loadingStop', 'gameplayStart']);
  assert(t.store['little-sudoku-garden-v1:2026-09-12'], 'saves go through SDK data');
  assert.equal(Object.keys(t.browserStore).length, 0, 'no direct localStorage use');
  assert.equal(t.get('hint').textContent, 'A little hint · 3 free');

  // 2. Three free hints, then a rewarded video, then a cooldown.
  for (let i = 0; i < 3; i++) t.get('hint').onclick();
  assert(!t.log.includes('ad:rewarded'));
  assert.equal(t.get('hint').textContent, '▶ Hint · short video');
  t.get('hint').onclick();
  assert.deepEqual(t.log.slice(-4), ['gameplayStop', 'ad:rewarded', 'muted:true', 'gameplayStart']);
  assert.equal(t.run('adMuted'), false, 'unmuted after the ad');
  const ads = t.log.filter(x => x === 'ad:rewarded').length;
  t.get('hint').onclick();
  assert.equal(t.log.filter(x => x === 'ad:rewarded').length, ads, 'cooldown blocks a second video at once');
  assert.match(t.get('message').textContent, /next video hint/);

  // 3. Solving: gameplay stops, Next shows, midgame ad plays before navigating.
  t.run('SOLUTION.forEach((n,i)=>{if(!GIVEN[i]){select(i);enter(n);}})');
  assert.equal(t.log.at(-1), 'gameplayStop');
  assert.equal(t.get('next-garden').hidden, false);
  assert.equal(t.get('hint').disabled, true, 'no video hint offered on a finished garden');
  t.get('next-garden').onclick();
  assert.deepEqual(t.log.slice(-3), ['ad:midgame', 'muted:true', 'navigate:2026-09-13']);

  // 4. Ad blocker: no reward, a notice, game still navigates after midgame errors.
  t = await run({adResult: 'adblock', saved: {'little-sudoku-garden-v1:2026-09-12:hints': '3'}});
  const before = t.get('message').textContent;
  t.get('hint').onclick();
  assert.match(t.get('message').textContent, /ad blocker/);
  assert.notEqual(t.get('message').textContent, before);
  t.run('SOLUTION.forEach((n,i)=>{if(!GIVEN[i]){select(i);enter(n);}})');
  t.get('next-garden').onclick();
  assert.equal(t.log.at(-1), 'navigate:2026-09-13');

  // 5. A garden completed on an earlier visit starts as a break, not gameplay.
  const solved = await run();
  const done = solved.run('JSON.stringify({values:SOLUTION,notes:[...Array(36)].map(()=>[])})');
  t = await run({saved: {'little-sudoku-garden-v1:2026-09-12': done}});
  assert(!t.log.includes('gameplayStart'));

  // 6. Site mute setting silences the game.
  t = await run({mode: 'greenhouse'});
  t.sdk.listener({muteAudio: true});
  assert.equal(t.run('adMuted'), true);

  // 7. Off-portal (SDK "disabled" or missing): no ads, unlimited hints, browser saves.
  for (const opts of [{environment: 'disabled'}, {sdkPresent: false}]) {
    t = await run(opts);
    for (let i = 0; i < 6; i++) t.get('hint').onclick();
    assert(!t.log.some(x => x.startsWith('ad:') || x.startsWith('gameplay')));
    assert(t.browserStore['little-sudoku-garden-v1:2026-09-12']);
    t.run('SOLUTION.forEach((n,i)=>{if(!GIVEN[i]){select(i);enter(n);}})');
    t.get('next-garden').onclick();
    assert.equal(t.log.at(-1), 'navigate:2026-09-13');
  }

  // 8. The last garden of the year has no Next button.
  t = await run({date: '2027-09-10'});
  t.run('SOLUTION.forEach((n,i)=>{if(!GIVEN[i]){select(i);enter(n);}})');
  assert.equal(t.get('next-garden').hidden, true);

  console.log('Portal layer verified: boot order, SDK saves, free/video hints, cooldown, midgame between gardens, muting, ad-block notice, off-portal fallback.');
})().catch(e => { console.error(e); process.exit(1); });
