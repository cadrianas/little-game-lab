'use strict';
// Web-portal layer for the CrazyGames build (see build-portal.cjs), adapted
// from sudoku-garden/portal.js. Loads the SDK first, then the game scripts, so
// saves come from the SDK's Data module from the first frame. Outside
// CrazyGames (SDK "disabled" or missing) it stays out of the way: no ads,
// unlimited free hints, browser saves.
// Fair-play rules: undo and rewind are always free; hints are 3 free per level,
// then an optional video; midgame ads never in a player's first session, and
// then at most one every LEVELS_PER_AD levels (the SDK adds its own 3-minute cap).
(() => {
  const FREE_HINTS = 3;
  const REWARDED_COOLDOWN = 30000;
  const LEVELS_PER_AD = 3;
  let sdk = null, game = null, playing = false, adPlaying = false, siteMuted = false, lastReward = 0;
  let firstSession = true, levelsSinceAd = 0, loading = true, wantPlay = false;

  const shield = document.createElement('div');
  shield.className = 'ad-shield';
  shield.hidden = true;
  shield.setAttribute('aria-live', 'polite');
  shield.textContent = 'One moment…';

  function gameplay(on) {
    if (!sdk || on === playing) return;
    playing = on;
    try { on ? sdk.game.gameplayStart() : sdk.game.gameplayStop(); } catch (e) { console.warn(e); }
  }
  function applyMute() { if (game) game.setMuted(adPlaying || siteMuted); }

  // Shows one ad with the UI blocked; done(true) only when the ad finished.
  function showAd(type, done) {
    const wasPlaying = playing;
    gameplay(false);
    shield.textContent = 'One moment…';
    shield.hidden = false;
    let settled = false;
    const finish = ok => {
      if (settled) return;
      settled = true;
      adPlaying = false; applyMute();
      shield.hidden = true;
      if (wasPlaying) gameplay(true);
      done(ok);
    };
    try {
      sdk.ad.requestAd(type, {
        adStarted: () => { adPlaying = true; shield.textContent = ''; applyMute(); },
        adFinished: () => finish(true),
        adError: error => { finish(false); if (type === 'rewarded' && game) game.say(rewardedErrorText(error)); },
      });
    } catch (e) { console.warn(e); finish(false); }
  }
  function rewardedErrorText(error) {
    if (error && error.code === 'adblock') return 'Video hints aren’t available with an ad blocker. Undo and rewind are always free, and each level brings fresh free hints.';
    return 'No video is available just now. Undo and rewind are always free.';
  }

  const read = (k, fallback) => { try { const v = portal.storage.getItem(k); return v === null ? fallback : v; } catch { return fallback; } };
  const write = (k, v) => { try { portal.storage.setItem(k, String(v)); } catch {} };
  const hintsUsed = () => Number(read(game.hintKey(), 0)) || 0;
  function updateHintButton() {
    const button = document.getElementById('hint');
    if (!button || !game) return;
    if (!sdk) { button.textContent = 'Show a move'; button.title = ''; return; }
    const left = FREE_HINTS - hintsUsed();
    button.textContent = left > 0 ? `Show a move · ${left} free` : '▶ Show a move · short video';
    button.title = left > 0 ? '' : 'Optional: watch a short video to see one move';
  }

  const portal = window.SpoolPortal = {
    storage: null,
    attach(api) { game = api; applyMute(); },
    // Gameplay starts only once loading has stopped (CrazyGames requirement).
    start() { updateHintButton(); wantPlay = true; if (!loading) gameplay(true); },
    complete() { wantPlay = false; gameplay(false); },
    hint(runHint) {
      if (!sdk) { runHint(); return; }
      const used = hintsUsed();
      if (used < FREE_HINTS) { write(game.hintKey(), used + 1); runHint(); updateHintButton(); return; }
      const wait = REWARDED_COOLDOWN - (Date.now() - lastReward);
      if (wait > 0) { game.say(`Your next video hint is ready in ${Math.ceil(wait / 1000)} seconds. Undo and rewind are free meanwhile.`); return; }
      showAd('rewarded', ok => { if (ok) { lastReward = Date.now(); runHint(); } });
    },
    // A finished level is the natural break. Ask for a midgame ad only after
    // the player's first session, and only every few levels.
    next(go) {
      levelsSinceAd++;
      if (!sdk || firstSession || levelsSinceAd < LEVELS_PER_AD) { go(); return; }
      levelsSinceAd = 0;
      showAd('midgame', () => go());
    },
  };

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src; s.onload = resolve; s.onerror = () => reject(new Error(`Could not load ${src}`));
      document.head.append(s);
    });
  }

  async function boot() {
    document.body.append(shield);
    const candidate = window.CrazyGames && window.CrazyGames.SDK;
    if (candidate) {
      try {
        await candidate.init();
        if (candidate.environment === 'crazygames' || candidate.environment === 'local') sdk = candidate;
      } catch (e) { console.warn('CrazyGames SDK unavailable; running without ads.', e); }
    }
    if (sdk) {
      try { sdk.game.loadingStart(); } catch {}
      portal.storage = sdk.data;
      const sessions = Number(read('spool-sort-v1:sessions', 0)) || 0;
      firstSession = sessions === 0;
      write('spool-sort-v1:sessions', sessions + 1);
      try {
        siteMuted = !!(sdk.game.settings && sdk.game.settings.muteAudio);
        sdk.game.addSettingsChangeListener(settings => { siteMuted = !!settings.muteAudio; applyMute(); });
      } catch {}
    }
    for (const src of ['levels.js', 'core.js', 'game.js']) await loadScript(src);
    if (sdk) { try { sdk.game.loadingStop(); } catch {} }
    loading = false;
    gameplay(wantPlay);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
