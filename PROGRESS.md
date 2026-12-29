# TypingGhost Progress

## Update 2
- **Race Track Redesign (`src/App.tsx`, `index.html`, `src/index.css`)**: Horizontal **You** (Electric Cyan `#22d3ee`) vs **Ghost** (Warm Amber `#f59e0b`) track lanes with spring-animated runner markers, `Syne` display + `JetBrains Mono` typing typography, and a Finish Line results card.
- **Synthesized Web Audio Sound (`src/lib/soundEngine.ts`)**: Debounced keystroke ticks, mistake thuds, overtake rising/falling tones, and win/loss finish fanfare with persisted mute toggle.
- **Live Overtake Indicator**: Real-time `"You're ahead by X characters"` / `"Ghost is ahead by X characters"` badge.
- **20 Passages + Daily Passage (`src/data/passages.ts`)**: Tagged `Easy`, `Medium`, `Hard`, and `Code` with difficulty filter chips and deterministic `getDailyPassage()`.
- **Your Ghosts Redesign**: Inline SVG WPM trend sparklines (`wpmHistory` up to 10 attempts) and `"Clear this ghost"` with confirm step.
- **Tests**: Added unit tests for marker %, daily passage determinism, and sound toggle persistence (`6/6` passed).

## Update 3 — Ghost Party + Soundboard Comedic Rebuild
- **Direction Chosen**: Combined **(a) Ghost Party** (original SVG ghost mascots `GhostMascot.tsx` with idle wobble & mistake tongue-out) and **(b) Soundboard** (Whistle, Boing!, Scratch stingers) on a bright sunny `#fffbeb` palette with `Fredoka` display + `JetBrains Mono` typing typography.
- **Pre-Race Flow**: Explicit `"Start Race"` button → `3, 2, 1, GO!` countdown with beeps (keystrokes ignored until `GO!`) + `"Stop"` button with confirm/resume.
- **Typed-Out Intro (`src/components/GhostIntro.tsx`)**: Types `"TypingGhost"` letter-by-letter with mechanical key-clacks, then pops the ghost mascot with a `"boo"` wobble (skip/reduced-motion supported).
- **Awards Ceremony (`src/lib/awards.ts`)**: Assigns comedic titles (`Ghost Got Spooked`, `Comeback Kid`, `Oops-Prone`, `Fastest Fingers`, `Steady Eddie`) with unit tests (`10/10` passed).

## Update 4 — Passage Shuffle & 2-Minute Time Trial Mode
- **Repetitive Passage Root Cause**: `App.tsx` initialized `selectedId` to `PASSAGES[0]!.id` on every load. Fixed with `pickRandomPassage()` (persisted in `localStorage` so it never repeats back-to-back) + a visible **Shuffle** button.
- **Time Trial Mode (`src/components/TimeTrialView.tsx`, `src/lib/wordStream.ts`)**: 2-minute free typing speed test using **220** common English words, live WPM + countdown timer, **Start → 3-2-1-GO → Stop** flow, Dexie `timeTrials` table (v2), and **Time Trial History** with personal best WPM. (Duration is fixed at 2 minutes; custom duration options would be a natural next addition.)
- **Home Mode Selector**: Added **Race Your Ghost** vs **Time Trial (2 Min)** mode cards.
- **Tests**: Added unit tests for non-repeating passage shuffle, `>=200` common words, varied batch generation, and Time Trial WPM/raw WPM (`10/10` passed).

## Update 5 — Dynamic Difficulty Generators & Filter Bar Cleanup
- **Removed Dropdown & Shuffle**: Removed the passage-name `<select>` and **Shuffle** button. Selecting or re-clicking any difficulty chip (`All`, `Easy`, `Medium`, `Hard`, `Code`) shows a brief `"Generating a new one for you…"` transition and generates a fresh passage.
- **Word Pools & Code Bank (`src/lib/passageGenerator.ts`)**:
  - `EASY_WORDS`: **150** short common words (26-word unique assemblies).
  - `MEDIUM_WORDS`: **150** longer/hyphenated/apostrophe words with natural commas/periods.
  - `HARD_WORDS`: **150** irregular/capitalized/symbol-mixed tokens (32-word assemblies).
  - `CODE_SNIPPETS`: **24** original snippets (6 each for `Python`, `JavaScript`, `Java`, `C`) with language badge and per-snippet `hashKey`.
- **Tests**: Added unit tests verifying pool sizes (`>=150` / `>=24`), 20 consecutive non-repeating generations per difficulty, and `Code` language labels (`12/12` passed).

## Update 6 — Root Cause & Fix for "Same Content Appears"
- **Root Cause**: On the `ready` screen, `App.tsx` only displayed `activePassage.title` (`"Easy Run"`, `"Medium Run"`, `"Hard Run"`), hiding `activePassage.text` until after `Start Race` -> `3-2-1-GO!`. Because the title was identical on every Easy/Medium/Hard generation, re-clicking a difficulty chip looked like nothing changed. Also, the typing `<p>` lacked `whitespace-pre-wrap`, collapsing Code indentation/newlines.
- **Fixes**:
  - Added a `font-mono-type` preview of `activePassage.text` on the `Get Ready!` screen so every click visibly shows the newly generated words/code immediately.
  - Added `whitespace-pre-wrap` to the typing `<p>` so Code indentation and newlines are preserved.
  - Added dev-mode `console.log('[TypingGhost] Generated:', ...)` on every chip click.
  - All 24 Code snippets are 5–10 line medium/hard algorithms (`Python`, `JavaScript`, `Java`, `C`).

## Update 7 — Unified Mascot, Arcade Light Palette, Replay Theater & Ghost vs Ghost
- **Color Direction**: Chosen **(a) Playful Arcade Light** (`#f8fafc` off-white, `#7c3aed` Electric Violet for You, `#fb7185` Hot Coral for Ghost, `#1e1b4b` deep indigo ink).
- **One Ghost Mascot (`src/components/GhostMascot.tsx`)**: Added `state="idle|focused|happy|spooked|sad"` used across the header, You/Ghost lanes, Results, Replay Theater, and Ghost vs Ghost.
- **Live Ahead/Behind Callout**: Centered badge between lanes showing `"You're ahead by X characters!"` / `"Ghost is ahead by X characters!"`.
- **Ghost Replay Theater (`src/components/ReplayTheaterModal.tsx` + `src/lib/replayCommentary.ts`)**: Solo ghost playback with `0.5x / 1x / 2x` speed control and auto-generated commentary (e.g. `"Flawless run — not a single backspace!"`, `"Past-you froze for 2.3 seconds at ..."`).
- **Ghost vs Ghost (`src/components/GhostVsGhostView.tsx`)**: Spectate mode appearing when 2+ attempts exist for a passage.
- **Tests**: Added unit tests for `generateReplayCommentary` (`14/14` passed).

## Update 8 — Aggregate Analytics, Typing DNA Fingerprint & Weakness Heatmap
- **Aggregate Analytics (`src/lib/typingAnalytics.ts`)**: `computePairTimings`, `computeKeyErrorRates`, `computeRhythmSignature`, `describeRhythmSignature`, and `buildWeakSpotPracticePassage`.
- **Typing DNA Fingerprint (`src/components/FingerprintModal.tsx`)**: Deterministic radial SVG ring from the 4 rhythm numbers, plain-English description, `< 3` attempts empty state, and PNG download.
- **Weak Spots Heatmap (`src/components/WeakSpotsModal.tsx`)**: QWERTY error-rate heatmap (green/amber/red, neutral gray for `< 3` occurrences), top 5 slowest letter-pairs, and **Practice my weak spots** generator.
- **Tests**: Added `src/test/typingAnalytics.test.ts` (4 new tests; `18/18` passed).

## Update 9 — Code Snippet ASCII Validation & Ligature Fix
- **Root Cause of `≠` Display**: `CODE_SNIPPETS` already used ASCII `!=` in source, but `JetBrains Mono` rendered `!=` as a `≠` ligature. Disabled `font-variant-ligatures` and `calt` on `.font-mono-type` in `src/index.css` so `!=`, `<=`, `>=`, `=>` always display as exact keyboard characters.
- **Validation Script**: Added `scripts/validate-code-snippets.mjs` verifying all 24 `CODE_SNIPPETS` (`Python`, `JavaScript`, `Java`, `C`) contain only standard ASCII keyboard-typable characters (`0` errors found).
