# Milo Android audit and implementation specification

Audited 14 October 2026. Scope: existing standalone Milo source, puzzle bank, persistence, progression, mobile CSS, and Android readiness. This document changes no gameplay. No Android build, emulator run, browser rendering, or physical-device playtest was performed.

## Decision

Reuse the current HTML/CSS/JavaScript game for the first Android experiment. The rules, puzzle bank, artwork, synthesized music, notes, undo, and celebrations are usable foundations. Build sequential progression and reliable persistence before adding analytics or packaging. A React Native rewrite is not justified by this audit.

Capacitor is a suitable packaging candidate because it supports existing JavaScript projects and native plugins. This is an architectural recommendation, not evidence of tested Android compatibility. Official references: [Capacitor](https://capacitorjs.com/docs), [App lifecycle](https://capacitorjs.com/docs/apis/app), [Preferences](https://capacitorjs.com/docs/apis/preferences).

Confirmed product scope: 365 sequential levels, completed-level replay, automatic unfinished saves, offline play, no daily locks, accounts, energy, ads, or notifications at launch. Keep the 24 Deep Woods gardens out of the initial campaign, preserving their data for a later expansion.

Milo is an Irish setter puppy according to the existing artwork description in `milo.js`.

## Evidence and verification

- `python3 milo-garden/verify.py` passed: 365 distinct layouts, connected habitats, unique solutions, distinct IDs, original six preserved.
- `python3 milo-garden/verify_challenges.py` passed: 24 connected, uniquely solvable hard gardens; 6–24 cells unresolved by the basic deduction benchmark.
- Executed the actual JavaScript rule functions in a Node VM: all 389 supplied solutions are accepted; removing one firefly or replacing it with a pencil mark prevents completion for every puzzle. This checks rules, not DOM interactions.
- Parsed `index.html`'s embedded bank and compared it with `gardens.json` plus `challenges.json`: exact match.
- Main bank: all 365 puzzles are 10×10. All have zero unresolved cells under `generate_challenges.difficulty`; deduction rounds range from 1 to 4. There is no designed increasing difficulty order: the first six are preserved and subsequent puzzles follow generation order.
- Runtime assets total 8,326,091 bytes, approximately 7.94 MiB. The three PNGs account for approximately 7.68 MiB. No external URL references occur in the generated HTML; runtime code uses local assets and synthesized audio. This supports bundled offline use, but a first visit to the hosted website is not an installable offline app: no service worker is present.

The verifier descriptions overstate individual flower-clue necessity. The main verifier establishes multiple solutions before flower constraints and a unique final solution; it does not remove each flower and prove each individual clue indispensable. Do not claim that stronger property without adding a check.

## Findings to address before app testing

| Finding | Evidence | Required action |
| --- | --- | --- |
| Navigation is unrestricted | `standalone.js` populates every garden; template previous/next handlers and two completion buttons navigate freely | Centralize an unlock check used by every entry point, not just the level selector |
| Next wraps into challenges or back to the beginning | `milo.js` and `celebration.js` use modulo over all 389 puzzles | Use a separate 365-ID campaign and explicit final-level behavior |
| Saves partly depend on ordering | Board states and completion records use puzzle IDs, but `PROGRESS + ':last'` stores `puzzleIndex` | Store current puzzle ID; retain a versioned fixed campaign map |
| Completion is not an explicit transaction | `render()` calls `checkWin()`; solved restores call `save()` again | Detect a completion transition in the controller and persist completion/unlock once; restoring a solved board must not emit completion analytics |
| Completion statistics are overwritten | `save()` replaces `{moves,hints}` whenever a solved board is restored or completed again | Preserve first completion; record replay statistics separately if needed |
| Undo can be re-enabled after completion | `milo.js` disables Undo for finished boards, then the outer `standalone.js` render sets disabled solely from history length | Make finished state part of the final control-state calculation |
| Storage failures can be invisible or partially applied | `save()` catches silently; boards and results use separate writes; parsed `walks` accepts arrays and entry handling is not fully defensive | Validate records, migrate explicitly, report failed saves, and preserve the last valid state |
| Phone layout hides the main character | `standalone.css` hides `.milo-companion` at widths ≤760px | Keep Milo visible on Home; evaluate a compact presence in gameplay |
| Board shrinks with screen height | Same breakpoint uses `width:min(100%,calc(100dvh - 22.5rem))`, with scrolling disabled | Design a usable phone board with optional zoom/pan; allow content to scroll on short screens |
| Controls and clue text become small | Flower tallies drop to 9px; a 360px-wide board necessarily has cells below 36px before margins | Test touch accuracy and clue readability; avoid relying only on squeezing all content into one viewport |
| Help and semantics need another pass | Scroll label promises sideways scrolling despite mobile CSS; board uses `gridcell` buttons without grid rows or arrow-key navigation | Correct labels; test TalkBack, focus order, enlarged text, and region identification beyond color |
| Hints reveal solution cells | `useHint()` looks up the stored solution; it does not explain a computed deduction | Keep the feature, but describe it honestly; defer a reasoning-based hint engine |
| No app analytics or Android shell exists | No Capacitor configuration, Android project, event client, consent UI, or active-duration timer found | Add these after campaign and persistence behavior stabilize |

The sizing concerns are static CSS findings, not measured device screenshots. For example, at 360×640 CSS pixels and a 16px root font, the height formula limits the frame to 280px before its internal padding and row clues; cells will be smaller still. Landscape and enlarged text need explicit testing.

## Proposed source changes

Keep the published browser game freely selectable. Add an app-specific entry point/controller that reuses shared rules and artwork; avoid changing the existing web edition's progression as a side effect.

| Existing or proposed file | Responsibility |
| --- | --- |
| `index.template.html` | Extract embedded rule/state code and inline presentation into shared source; keep browser entry usable |
| `engine.js` (new) | Pure rules: neighbors, totals, conflicts, solved check, cell transitions; no storage, DOM, or telemetry |
| `campaign.json` (new) | Campaign version and fixed ordered list of the 365 existing puzzle IDs |
| `progress.js` (new) | Versioned validation, migration, current ID, boards, completion, unlock derivation, and serialized writes |
| `app.js` / `app.template.html` / `app.css` (new) | Home, Continue, level selection, settings, puzzle navigation, completion, and phone layout |
| `standalone.js` | Retain browser selection behavior; share persistence helpers where appropriate |
| `milo.js`, `celebration.js` | Replace function-wrapping chains with explicit state/event hooks; route next through campaign controller |
| `music.js` | Preserve local synthesis; connect foreground/background handling to app lifecycle |
| `build.py` | Generate browser and app outputs reproducibly; explicitly include runtime assets in app build output |
| `analytics.js` (new) | Provider-independent events, consent state, queue limits, and foreground active time |
| `package.json`, `capacitor.config.*`, `android/` (new) | Android wrapper and repeatable build scripts after web app behavior is validated |

The current build edits template markup by string replacement. Do not edit only generated `index.html`; every intentional change must survive rebuilding from source.

## Campaign and saving contract

Freeze the first campaign's order before public release. Level number is presentation; puzzle ID identifies data and saved state. Example: level 1 maps to ID 51001, level 7 to ID 62001. Never replace a released ID with a different layout.

Use a versioned record containing `schemaVersion`, `campaignVersion`, `currentPuzzleId`, `completedByPuzzleId`, `boardsByPuzzleId`, and settings. Board records contain validated cells, history capped at ten, moves, hints, and accumulated active duration. Store first-completion metadata separately from mutable replay state.

Derive the next unlocked level from the contiguous completed campaign prefix. Validate access in the controller for selector, arrows, Continue, completion buttons, and restored current level. Finishing level 365 offers replay and campaign completion, never an accidental challenge or wraparound.

Completion and next-level unlock belong in the same logical save. Update the UI immediately, serialize persistence writes, and retain recoverable previous data on migration failure. Save after meaningful board changes and on backgrounding; do not rely exclusively on shutdown events.

Use a storage adapter: browser local storage for the web edition and evaluate native Preferences for the initial Android record. Capacitor's documentation warns that mobile operating systems can clear WebView local storage and offers native Preferences for lightweight persistence. Size and write behavior must be measured before choosing the final record organization. Ordinary app updates must preserve saves in an upgrade test; uninstalling or clearing app data is outside that guarantee.

Browser saves do not automatically transfer to a separately installed Android app. For existing browser users, consider a later explicit export/import feature. If migrating legacy records within the same storage context, translate the last index using the original 389-ID ordering and define how out-of-order completions affect the new sequential campaign.

## Minimal analytics specification

Keep the provider choice open until native packaging and consent behavior are defined. Do not transmit events before analytics opt-in; declining must leave gameplay fully usable. No session replay or per-cell telemetry in the MVP. Never retrofit a supposed historical play session by uploading pre-consent activity.

Events: `first_open` (first observed consenting launch), `level_start` (new/resume/replay), `level_complete` (actual completion transition), `level_exit` (intentional departure from unfinished puzzle), `hint_used`, and `next_level_clicked`. Add a single session convention based on foreground activity with a documented inactivity threshold. Backgrounding is a pause, not proof of abandonment.

Properties: unique event ID, timestamp, pseudonymous install ID, session ID, app/content/campaign version, permanent puzzle ID, displayed level number, attempt ID, replay flag, moves, hints, and foreground active duration where relevant. Record app version separately from content version. Completion must not be emitted on render, restored solved boards, or repeated modal openings. A deliberate solved replay may emit a replay completion, excluded from first-completion funnels.

Use bounded offline queues only while consent is enabled; disabling analytics clears pending telemetry. Fix a documented reporting timezone for exact-day retention. Retention activity is starting/resuming a puzzle, not merely opening Home. Clearly distinguish first-open cohorts from consented-observation cohorts and report consent-related sampling limits.

Launch analysis: first-level completion, progression reach, first-attempt duration/hints, replay behavior, and D1/D7 gameplay retention with cohort counts. The earlier 25%/10% targets are provisional hypotheses. A 30-day acquisition window needs another 30 days for its final cohort's D30 result. Do not call missing completion events proof of player abandonment.

## Implementation order and acceptance checks

1. **Shared engine and campaign.** Preserve all puzzle IDs, freeze campaign map, implement sequential unlocking and final-level behavior. Test every navigation route, replay, restored current level, and completion idempotency.
2. **Persistence.** Migrate legacy shapes defensively; handle malformed records, unavailable storage, rapid changes, and interrupted writes. Test unfinished boards, pencil marks, undo, and completion across reloads. Verify first-completion statistics survive replay.
3. **Phone experience.** Build Home/Continue/levels/settings; test 360×640, 393×852, short landscape, enlarged text, and TalkBack. Confirm dialogs and controls stay reachable and the board can be solved comfortably. Keep rules accessible during play.
4. **Android package.** Bundle local assets; test airplane-mode cold start, background/resume, hardware Back, music interruption, force-stop/relaunch, and signed version A→B upgrade without progress loss. Measure image decode memory and optimize PNG copies if needed, preserving originals.
5. **Analytics.** Add consent-aware events and validate captured payloads, offline queue behavior, duplicate prevention, active time, and restoration behavior. Defer provider dashboard/notebook work until an event fixture and export format exist.
6. **Closed test preparation.** Produce a build and device-test results before preparing the store listing. Verify current Play requirements at that time; this audit does not assess store eligibility or publication policy.

First milestone: a browser-testable app edition with sequential levels, reliable versioned saves, and a usable phone layout. Then package that same edition for Android. The existing game remains available throughout.
