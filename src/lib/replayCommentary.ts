import type { KeyEventRecord } from '../types';

export function generateReplayCommentary(events: KeyEventRecord[], text: string): string {
  if (events.length === 0) return 'Ready for your first recorded run!';

  const backspaces = events.filter((e) => e.ch === 'Backspace').length;
  if (backspaces === 0) {
    return 'Flawless run — not a single backspace!';
  }

  let maxGap = 0;
  let maxGapIdx = 0;
  for (let i = 1; i < events.length; i++) {
    const gap = events[i]!.t - events[i - 1]!.t;
    if (gap > maxGap) {
      maxGap = gap;
      maxGapIdx = i;
    }
  }

  if (maxGap >= 1500) {
    const wordAtPause = text.slice(0, maxGapIdx).trim().split(/\s+/).pop() || 'that word';
    return `Past-you froze for ${(maxGap / 1000).toFixed(1)} seconds at "${wordAtPause}".`;
  }

  if (backspaces >= 6) {
    return `Chaos mode: ${backspaces} corrections along the way, but you still finished!`;
  }

  const half = Math.floor(events.length / 2);
  const firstHalfDur = events[half]!.t - events[0]!.t;
  const secondHalfDur = events[events.length - 1]!.t - events[half]!.t;
  if (secondHalfDur < firstHalfDur * 0.85) {
    return 'Slow start, blazing finish — you really warmed up halfway through!';
  }

  if (events.length >= 10) {
    return 'Steady rhythm from start to finish with clean keystrokes.';
  }

  return 'Strong finish — every keystroke counted!';
}
