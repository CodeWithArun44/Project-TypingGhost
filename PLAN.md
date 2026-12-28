# TypingGhost — Plan

## Architecture
- Single-page React 19 + TypeScript (strict) + Vite + Tailwind CSS + Framer Motion + Dexie (IndexedDB).
- No router, no backend, no accounts. Deployed as a static site on GitHub Pages via GitHub Actions.
- **Visual Direction**: Retro terminal/arcade race feel — `JetBrains Mono` for typing, `Space Grotesk` for UI chrome, Electric Amber (`#f59e0b`) for **You** vs Ghost Cyan (`#22d3ee`) for **Ghost** on a dark `#090b10` track.

## Ghost Recording & Replay
1. Each passage is hashed (`hashPassage`) to key its stored ghost in IndexedDB (`Dexie`).
2. On first run, `performance.now()` records every keystroke (`{ ch, t }` including `Backspace`) from the first character.
3. On subsequent runs, the stored timeline replays in real time via `requestAnimationFrame` against `performance.now()`, reconstructing the ghost's exact text & backspaces.
4. Both racers' progress bars and live WPM update smoothly; results compare final time, WPM, and accuracy, letting the user save faster runs (or override).

## File Tree
```text
├── .github/workflows/deploy.yml
├── src/
│   ├── main.tsx, App.tsx, index.css, types.ts
│   ├── db/ghostDb.ts
│   ├── data/passages.ts
│   ├── lib/ (ghostEngine.ts, hash.ts)
│   └── test/ghostEngine.test.ts
├── PLAN.md, DEPLOY.md, README.md
└── package.json, tsconfig.json, vite.config.ts, index.html
```
