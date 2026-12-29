import { EASY_WORDS, MEDIUM_WORDS } from './passageGenerator';
import type { KeyEventRecord } from '../types';

export interface PairTiming {
  pair: string;
  avgMs: number;
  count: number;
}

export interface KeyErrorStat {
  key: string;
  errorRatePct: number;
  count: number;
}

export interface RhythmSignature {
  avgIntervalMs: number;
  varianceMs: number;
  punctPauseMs: number;
  correctionRatePct: number;
}

export function computePairTimings(timelines: KeyEventRecord[][], minCount = 3): PairTiming[] {
  const sums = new Map<string, { total: number; count: number }>();

  for (const events of timelines) {
    for (let i = 1; i < events.length; i++) {
      const prev = events[i - 1]!;
      const curr = events[i]!;
      if (prev.ch === 'Backspace' || curr.ch === 'Backspace') continue;
      const dt = curr.t - prev.t;
      if (dt < 0 || dt > 5000) continue;
      const pair = `${prev.ch.toLowerCase()}${curr.ch.toLowerCase()}`;
      if (!/^[a-z]{2}$/.test(pair)) continue;
      const entry = sums.get(pair) ?? { total: 0, count: 0 };
      entry.total += dt;
      entry.count += 1;
      sums.set(pair, entry);
    }
  }

  const out: PairTiming[] = [];
  for (const [pair, { total, count }] of sums.entries()) {
    if (count >= minCount) {
      out.push({ pair, avgMs: Math.round(total / count), count });
    }
  }
  return out.sort((a, b) => b.avgMs - a.avgMs);
}

export function computeKeyErrorRates(timelines: KeyEventRecord[][], minCount = 3): Map<string, KeyErrorStat> {
  const stats = new Map<string, { errors: number; count: number }>();

  for (const events of timelines) {
    for (let i = 0; i < events.length; i++) {
      const ev = events[i]!;
      if (ev.ch === 'Backspace') continue;
      const k = ev.ch.toLowerCase();
      if (!/^[a-z]$/.test(k)) continue;
      const entry = stats.get(k) ?? { errors: 0, count: 0 };
      entry.count += 1;
      if (events[i + 1]?.ch === 'Backspace') {
        entry.errors += 1;
      }
      stats.set(k, entry);
    }
  }

  const result = new Map<string, KeyErrorStat>();
  for (const [key, { errors, count }] of stats.entries()) {
    if (count >= minCount) {
      result.set(key, {
        key,
        errorRatePct: Math.round((errors / count) * 100),
        count,
      });
    }
  }
  return result;
}

export function computeRhythmSignature(timelines: KeyEventRecord[][]): RhythmSignature {
  const intervals: number[] = [];
  const punctIntervals: number[] = [];
  let totalKeys = 0;
  let backspaces = 0;

  for (const events of timelines) {
    for (let i = 0; i < events.length; i++) {
      const curr = events[i]!;
      totalKeys++;
      if (curr.ch === 'Backspace') {
        backspaces++;
        continue;
      }
      if (i > 0) {
        const prev = events[i - 1]!;
        const dt = curr.t - prev.t;
        if (dt >= 0 && dt <= 5000) {
          intervals.push(dt);
          if (/[ ,.;:!?]/.test(prev.ch)) {
            punctIntervals.push(dt);
          }
        }
      }
    }
  }

  const avgIntervalMs =
    intervals.length > 0 ? Math.round(intervals.reduce((a, b) => a + b, 0) / intervals.length) : 0;
  const varianceMs =
    intervals.length > 0
      ? Math.round(
          Math.sqrt(
            intervals.reduce((sum, v) => sum + (v - avgIntervalMs) ** 2, 0) / intervals.length,
          ),
        )
      : 0;
  const punctPauseMs =
    punctIntervals.length > 0
      ? Math.round(punctIntervals.reduce((a, b) => a + b, 0) / punctIntervals.length)
      : avgIntervalMs;
  const correctionRatePct = totalKeys > 0 ? Math.round((backspaces / totalKeys) * 100) : 0;

  return { avgIntervalMs, varianceMs, punctPauseMs, correctionRatePct };
}

export function describeRhythmSignature(sig: RhythmSignature): string[] {
  const lines: string[] = [];
  lines.push(
    sig.varianceMs < 65
      ? 'Steady and deliberate typist — consistent keystroke rhythm.'
      : 'Bursty sprinter — fast flurries between brief pauses.',
  );
  if (sig.punctPauseMs > sig.avgIntervalMs * 1.25) {
    lines.push('Pauses longest around spaces and punctuation.');
  }
  lines.push(
    sig.correctionRatePct <= 5
      ? 'Low correction rate — you rarely backspace.'
      : `Frequent corrector — ${sig.correctionRatePct}% backspace rate.`,
  );
  return lines;
}

export function buildWeakSpotPracticePassage(
  slowPairs: string[],
  errorKeys: string[],
  wordCount = 24,
): string {
  const pool = [...EASY_WORDS, ...MEDIUM_WORDS];
  const scored = pool.map((word) => {
    const lower = word.toLowerCase();
    let score = 0;
    for (const p of slowPairs) {
      if (lower.includes(p)) score += 3;
    }
    for (const k of errorKeys) {
      if (lower.includes(k)) score += 1;
    }
    return { word, score };
  });
  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, Math.max(wordCount * 2, 30)).map((s) => s.word);
  for (let i = top.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [top[i], top[j]] = [top[j]!, top[i]!];
  }
  return top.slice(0, wordCount).join(' ');
}
