# TypingGhost

Race against a recorded ghost of your own past typing attempts in real time — 100% on-device, no backend, no accounts.

## How Ghost Recording & Replay Works
1. Every passage (built-in or custom) is hashed (`hashPassage`) and keyed in IndexedDB via **Dexie**.
2. On your first run, `performance.now()` records every keystroke (`ch` + exact elapsed `t` in ms, including `Backspace`).
3. On your next run, `requestAnimationFrame` replays that timeline at the exact millisecond offsets, showing your live caret (amber) racing your past ghost (cyan).

## Setup
```bash
npm install
npm run dev      # http://localhost:5176/ (best on a physical keyboard)
npm test         # Vitest unit tests
npm run build    # Production build
```

## Deployment
See [DEPLOY.md](./DEPLOY.md) for GitHub Pages deployment steps.

## Live Demo
- **Vercel**: https://project-typingghost.vercel.app
