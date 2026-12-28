import type { KeyEventRecord } from '../types';

export function replayTimelineAt(events: KeyEventRecord[], elapsedMs: number): string {
  let out = '';
  for (const ev of events) {
    if (ev.t > elapsedMs) break;
    if (ev.ch === 'Backspace') {
      out = out.slice(0, -1);
    } else {
      out += ev.ch;
    }
  }
  return out;
}

export function calculateWpm(charCount: number, elapsedMs: number): number {
  if (elapsedMs <= 0 || charCount <= 0) return 0;
  const minutes = elapsedMs / 60000;
  return Math.round(charCount / 5 / minutes);
}

export function calculateAccuracy(totalKeystrokes: number, backspaces: number): number {
  if (totalKeystrokes <= 0) return 100;
  const clean = Math.max(0, totalKeystrokes - backspaces);
  return Math.round((clean / totalKeystrokes) * 100);
}

export function calcMarkerPct(typedLen: number, totalLen: number): number {
  if (totalLen <= 0 || typedLen <= 0) return 0;
  return Math.min(100, Math.round((typedLen / totalLen) * 100));
}
