# Milo's Garden: app plan

Plan written 23 October 2026. Nothing in this plan has been built yet.

## Where we start

There is already a working browser version of the app. `app.html` has the 365-level campaign, a Home screen, a level map, Settings, placement tools, zoom and the completion screen. `ANDROID-AUDIT.md` lists what still needs fixing. Checked on 23 October:

- `node test-campaign.cjs` passes (unlocks, replay, final level, malformed saves).
- `python3 verify.py` passes (365 unique, solvable puzzles).
- The browser tests (`test-campaign-browser.cjs` and `test-campaign-ui.cjs`) **cannot run yet**: Playwright isn't installed and the folder has no `package.json`.
- Nothing for Android or iOS is installed: no Android Studio or SDK, no full Xcode (only Command Line Tools). The system Java is 1.8, which is too old for Android builds. Android Studio comes with its own Java.
- `milo-garden/` has never been committed to git.

## Decisions so far

| Topic | Decision |
| --- | --- |
| Platforms | Android and iOS, built from the same HTML/JS game with Capacitor |
| End goal | Public release on Google Play and the App Store |
| Stage 1 test device | Android emulator on this Mac |
| Real devices | An iPhone. No Android phone, so Android hardware testing happens through closed-test testers |
| Home-screen / store name | Milo's Garden |
| Accounts | None yet: Google Play Console ($25 once) and Apple Developer Program ($99/year) are needed in Stage 6 |
| Analytics | Consent-based, in Stage 5; provider chosen then |
| Money | Free at launch. Ads or payments come after launch (Stage 8) |
| Browser edition | `index.html` stays as it is; the app work never changes it |

### Still open, needed before the stage named

- **App ID (Stage 1, final by Stage 6).** You don't have a domain. My suggestion is `com.adrianaciupeanu.milogarden`. Your own name doesn't require owning a domain. We can use a placeholder until the first store upload. After that it can never change.
- **Analytics provider (Stage 5).**
- **Ads or payments, and which kind (Stage 8).** This affects the privacy labels, the "contains ads" flag in the stores, and consent screens, so the store listing should be updated when this happens.
- **Privacy policy hosting (Stage 6).** Probably a page on this GitHub Pages site.

## How every stage runs

1. **Plan.** I say what will be built, which tests, and what you check by hand. I wait for your go.
2. **Tests first.** I write the failing tests and show they fail.
3. **Code.** I write the code until those tests pass.
4. **Check.** I run every check (old and new). A stage is only reported done when all are green. Then you do the manual checks listed for that stage.

`npm test` will run all automated checks together from Stage 1 onward.

---

## Stage 1: the game runs as an Android app in the emulator

The smallest version you can test yourself. It's the current `app.html` inside an Android app, with no changes to gameplay.

**What gets built**
- `package.json` with Capacitor and Playwright as dev dependencies, plus `npm test` running all existing checks.
- `build_app.py` (or a step inside `build.py`): copies the app's runtime files into `www/`. `app.html` becomes `www/index.html`, along with the JS, CSS, `campaign.json` data, `garden-map.svg` and the three PNGs. `www/` is generated and goes into `.gitignore`.
- `capacitor.config.json` with the app ID and the name "Milo's Garden".
- The generated `android/` project (Capacitor creates it; committed to git).
- A short "how to run in the emulator" section in `README.md`.

**Tests (written first)**
- `test-app-bundle.cjs`: after the build, `www/index.html` exists. Every file that the page references (`src`, `href`, CSS `url()`) exists in `www/`. There are no `http(s)://` references, so the app works offline. Nothing from the browser-only edition (`standalone.js`) is included.
- The config test checks that the app ID and name are set and the web folder is `www`.
- The existing tests: `test-campaign.cjs`, `verify.py`, `verify_challenges.py`, and both Playwright browser tests (now runnable).

**What you check by hand**
- One-time setup: install Android Studio and create a Pixel emulator (I'll give exact steps).
- The app installs and opens on Home with Milo visible and "Play · Level 1".
- Play and finish level 1. Level 2 unlocks.
- Swipe the app away completely, reopen it, and check that progress is still there.
- Turn on airplane mode in the emulator and reopen the app. It still works.
- Tap Music: you hear it. Press Home: tell me whether it stops (it probably won't yet, which Stage 2 fixes).
- Press the Back button and tell me what happens (it probably exits the app, which Stage 2 also fixes).

**Done when** all automated checks are green and you've played level 1→2 in the emulator.

---

## Stage 2: saves you can trust, and app behavior

The audit's persistence findings, plus the things an Android app has to do that a web page doesn't.

**What gets built**
- A storage adapter: native Preferences storage in the app, `localStorage` in the browser. The mobile OS can clear WebView `localStorage`.
- A one-time migration that moves an existing `localStorage` save into Preferences, keeping the old copy until the new one is confirmed written.
- Completion is saved in the same write as the unlock of the next level, exactly once. Restoring a solved board never counts as a new completion. Replays keep the first-completion stats.
- Undo stays disabled on finished boards.
- Visible message if a save fails. The last good save is never overwritten by a bad one.
- Save when the app goes to the background, pause music on background, and don't auto-resume music.
- Android Back button: Puzzle → Levels → Home → exit, and it closes open dialogs first.

**Tests (written first)**
- Unit tests (Node, with a fake storage): adapter read/write/failure, the migration (including a corrupt old save, a missing old save, and a migration interrupted halfway), completion happening exactly once, first-completion stats surviving a replay.
- Browser tests: the Back-button order (simulated), save on a simulated background event, Undo disabled after completion, the save-failure message.

**What you check by hand (emulator)**
- Back button order on every screen and with Settings open.
- Start music, press Home, come back: it's silent until you tap Music.
- Fill half a board, then force-stop the app from Android Settings and reopen it. The board and undo are still there.
- An existing Stage 1 save survives installing the Stage 2 build over it.

---

## Stage 3: it feels like a phone app

The phone-layout and accessibility findings, plus the visual identity.

**What gets built**
- The puzzle board is comfortable at phone sizes: tap targets of at least 44 px when zoomed, readable flower counts, and scrolling instead of squeezing on short screens.
- Milo stays visible on Home, with a small presence during play.
- App icon and splash screen (from the existing Milo art), status-bar color, and safe areas (notch, gesture bar).
- Smaller copies of the three PNGs for the app (currently about 7.7 MB). The originals stay untouched.
- Accessibility fixes from the audit: correct labels, focus order, screen-reader names for cells, and states shown by more than color alone.

**Tests (written first)**
- Playwright at 360×640, 393×852, landscape 640×360, and with 200% text: no horizontal page scroll, every control reachable, measured cell size at zoom ≥ 44 px, completion dialog fully on screen.
- Automated accessibility scan (axe) on Home, Levels, Puzzle and Settings: no serious issues.
- Bundle test: app image sizes stay under a set budget.

**What you check by hand**
- Play a full level in the emulator in portrait and landscape. Is it comfortable to tap? Can you read the flower counts?
- Look at the icon and splash on the emulator's home screen.
- TalkBack on: can you get from Home to a puzzle and place a firefly?
- Overall look: anything that feels "web page" instead of "app".

---

## Stage 4: iOS

The same app on the iOS simulator and your iPhone. Your iPhone works with a free Apple account. Builds installed that way expire after 7 days, which is fine for testing.

**What gets built**
- One-time setup: install full Xcode. Then the generated `ios/` project (Capacitor, committed).
- iOS fixes that show up: safe areas, swipe-back gesture instead of a Back button, audio behavior with the silent switch, and bounce scrolling.

**Tests (written first)**
- Any iOS-specific logic (e.g. the audio interruption handling) gets unit tests. The bundle and browser tests from earlier stages must stay green, since iOS uses the same `www/`.
- An iOS build through the command line must succeed (`xcodebuild` for the simulator).

**What you check by hand**
- Simulator: the same checklist as Stage 1–3 (play, unlock, force quit, airplane mode, music on background).
- On your iPhone: install it from Xcode, play a few levels, and check the silent switch with music on, a phone call or alarm interrupting music, and how the board feels to tap.

---

## Stage 5: analytics with consent

The consent-based events from the audit. Nothing is sent before you say yes, and the game works fully if you say no.

**What gets built**
- First you choose a provider (I'll prepare a short comparison).
- A consent screen and a toggle in Settings. Turning analytics off clears anything still queued.
- A provider-independent event layer: `first_open`, `level_start`, `level_complete`, `level_exit`, `hint_used`, `next_level_clicked`, with the properties listed in the audit. Also foreground active time and an offline queue with a size limit.
- Then the provider plugin behind that layer.

**Tests (written first)**
- No event is created or sent without consent. Declining keeps the game fully usable.
- `level_complete` fires once per real completion and never on reopening a solved board or reopening the dialog.
- The queue limit, clearing on opt-out, sending after going back online, and no duplicate event IDs.
- Active time pauses in the background.
- Event payloads are compared against fixture files.

**What you check by hand**
- Say yes and play a level. The events show up in the provider's debug view.
- Say no, play, then check that nothing arrived.
- Write the privacy-policy text together, based on exactly what's collected.

---

## Stage 6: store preparation and test tracks

**What you do (I can't do these for you)**
- Create the Google Play Console account ($25) and the Apple Developer account ($99/year). Both need identity verification, which can take days.
- Decide the final app ID.
- Sign up for and agree to the store terms.

**What gets built**
- Release signing for Android (an upload key stored safely outside git) and App Store signing in Xcode.
- Version numbering rules: app version separate from content and campaign version.
- Store listings: description, screenshots (generated with Playwright and the emulator/simulator), icon, privacy policy page on GitHub Pages, data-safety form (Play) and privacy label (Apple).
- An upload to Play's closed test track and to TestFlight.

**Tests (written first)**
- Release-build checks: the version number goes up compared with the last upload, no debug flags, signing configured, and the bundle test passes on the release build.
- Upgrade test: install version A, make progress, install version B over it. All progress is still there (automated on the emulator where possible).

**What you check by hand**
- **Google Play: new personal accounts currently need at least 12 testers opted in to a closed test for 14 days in a row before applying for production.** Check the rules when we get here, since they change. That makes this the slowest stage, so recruit family testers early.
- Testers install from Play and TestFlight. Collect their feedback (especially Android phones, since you don't have one).
- Read the listings and screenshots before they're submitted.

---

## Stage 7: public release

**What gets built**
- Fixes from tester feedback, each with a test first.
- A production submission to Google Play and to App Store review.

**What you check by hand**
- Answer any reviewer questions and press Publish. Submitting is your action.
- Install the public version from both stores on a clean device and play level 1.
- Install an update over it and confirm the save survives (the Stage 6 upgrade test, now for real).

---

## Stage 8 (after launch): ads or payments

Not designed yet. Before planning it we need to decide which kind: a one-time "support Milo" purchase, unlocking the planned levels 366–700, or ads. Each one changes:

- the store listing, data-safety form and privacy label (ads usually mean an "ads" flag and a consent screen in the EU/UK),
- the consent screen from Stage 5,
- the tax and payment profiles in both consoles.

This gets its own plan in the same format once Stage 7 is live.

---

## Not in this plan

- Levels 366–700 and the Deep Woods expansion. Puzzle IDs and campaign order must not change.
- Cloud saves or accounts. Saves stay on the device; uninstalling deletes them.
- Moving saves from the browser edition into the app.
- A reasoning-based hint engine. Hints keep revealing a solution cell and will say so honestly.
