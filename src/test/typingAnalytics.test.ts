import { describe, expect, it } from 'vitest';
import {
  buildWeakSpotPracticePassage,
  computeKeyErrorRates,
  computePairTimings,
  computeRhythmSignature,
  describeRhythmSignature,
} from '../lib/typingAnalytics';
import type { KeyEventRecord } from '../types';

const steadyTimeline: KeyEventRecord[] = [
  { ch: 'q', t: 100 },
  { ch: 'u', t: 300 },
  { ch: 'i', t: 400 },
  { ch: 'q', t: 500 },
  { ch: 'u', t: 700 },
  { ch: 'i', t: 800 },
  { ch: 'q', t: 900 },
  { ch: 'u', t: 1100 },
  { ch: 'i', t: 1200 },
  { ch: ' ', t: 1300 },
  { ch: 'a', t: 1400 },
];

const errorTimeline: KeyEventRecord[] = [
  { ch: 'z', t: 100 },
  { ch: 'Backspace', t: 200 },
  { ch: 'z', t: 300 },
  { ch: 'Backspace', t: 400 },
  { ch: 'z', t: 500 },
  { ch: 'a', t: 600 },
];

describe('TypingGhost Update 8 analytics', () => {
  it('computes per-pair average timings for pairs with >=3 occurrences', () => {
    const pairs = computePairTimings([steadyTimeline], 3);
    const qu = pairs.find((p) => p.pair === 'qu');
    expect(qu?.avgMs).toBe(200);
    expect(qu?.count).toBe(3);
  });

  it('computes per-key error rates from backspaces', () => {
    const rates = computeKeyErrorRates([errorTimeline], 3);
    expect(rates.get('z')?.errorRatePct).toBe(67);
  });

  it('produces distinct rhythm signatures and plain-English descriptions', () => {
    const s1 = computeRhythmSignature([steadyTimeline]);
    const s2 = computeRhythmSignature([errorTimeline]);
    expect(s1.correctionRatePct).toBe(0);
    expect(s2.correctionRatePct).toBeGreaterThan(20);
    expect(describeRhythmSignature(s1)[0]).toContain('Steady');
  });

  it('builds a weak-spot practice passage preferring slow pairs and error keys', () => {
    const text = buildWeakSpotPracticePassage(['qu'], ['z'], 10);
    expect(text.split(' ').length).toBe(10);
    expect(text.toLowerCase()).toContain('qu');
  });
});
