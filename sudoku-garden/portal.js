'use strict';
// Web-portal layer for the CrazyGames build (see build-portal.cjs).
// Loads the SDK-dependent pieces first, then the shared game scripts, so the
// game reads its saves from the SDK's Data module from the very first frame.
// Outside CrazyGames (SDK environment "disabled", or the SDK failed to load)
// it stays out of the way: no ads, unlimited free hints, browser saves.
(() => {
  const FREE_HINTS = 3;            // per garden, before a video hint is offered
  const REWARDED_COOLDOWN = 30000; // ms between video hints
  let sdk = null, game = null, playing = false, adPlaying = false, siteMuted = false, lastReward = 0;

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
    if (error && error.code === 'adblock') return 'Video hints aren’t available with an ad blocker. Each new garden comes with fresh free hints.';
    return 'No video is available just now. Try again in a little while.';
  }

  const hintKey = () => `${game.key}:hints`;
  function hintsUsed() { try { return Number(portal.storage.getItem(hintKey())) || 0; } catch { return 0; } }
  function setHintsUsed(n) { try { portal.storage.setItem(hintKey(), String(n)); } catch {} }
  function updateHintButton() {
    const button = document.getElementById('hint');
    if (!button || !game) return;
    if (!sdk) { button.textContent = 'A little hint'; return; }
    const left = FREE_HINTS - hintsUsed();
    button.textContent = left > 0 ? `A little hint · ${left} free` : '▶ Hint · short video';
    button.title = left > 0 ? '' : 'Optional: watch a short video for one hint';
  }

  const portal = window.GardenPortal = {
    storage: null,
    attach(api) {
      game = api;
      updateHintButton();
      applyMute();
    },
    complete() { gameplay(false); },
    hint(runHint) {
      if (!sdk) { runHint(); return; }
      const used = hintsUsed();
      if (used < FREE_HINTS) { setHintsUsed(used + 1); runHint(); updateHintButton(); return; }
      const wait = REWARDED_COOLDOWN - (Date.now() - lastReward);
      if (wait > 0) { game.say(`Your next video hint is ready in ${Math.ceil(wait / 1000)} seconds. Pencil notes can help meanwhile.`); return; }
      showAd('rewarded', ok => { if (ok) { lastReward = Date.now(); runHint(); } });
    },
    // A finished garden is the natural break between levels: offer a midgame
    // ad there (the SDK itself enforces frequency and skips early requests).
    next(go) {
      if (!sdk) { go(); return; }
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
      try {
        siteMuted = !!(sdk.game.settings && sdk.game.settings.muteAudio);
        sdk.game.addSettingsChangeListener(settings => { siteMuted = !!settings.muteAudio; applyMute(); });
      } catch {}
    }
    for (const src of ['puzzles.js', 'calendar.js', 'game.js']) await loadScript(src);
    if (sdk) { try { sdk.game.loadingStop(); } catch {} }
    // A garden finished on an earlier visit is a break screen, not gameplay.
    gameplay(!(game && game.complete));
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
