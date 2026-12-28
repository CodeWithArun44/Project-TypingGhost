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
