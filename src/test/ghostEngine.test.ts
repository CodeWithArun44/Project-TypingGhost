import { describe, expect, it } from 'vitest';
import { calculateAccuracy, calculateWpm, replayTimelineAt } from '../lib/ghostEngine';
import { hashPassage } from '../lib/hash';
import type { KeyEventRecord } from '../types';

describe('TypingGhost engine', () => {
  it('replays typed characters and backspaces accurately at any elapsed time', () => {
    const events: KeyEventRecord[] = [
      { ch: 'h', t: 100 },
      { ch: 'e', t: 200 },
      { ch: 'x', t: 300 },
      { ch: 'Backspace', t: 450 },
      { ch: 'l', t: 600 },
      { ch: 'l', t: 700 },
      { ch: 'o', t: 800 },
    ];
    expect(replayTimelineAt(events, 50)).toBe('');
    expect(replayTimelineAt(events, 320)).toBe('hex');
    expect(replayTimelineAt(events, 460)).toBe('he');
    expect(replayTimelineAt(events, 900)).toBe('hello');
  });

  it('calculates WPM and accuracy accurately', () => {
    expect(calculateWpm(50, 10000)).toBe(60); // 10 words in 10s = 60 WPM
    expect(calculateAccuracy(100, 5)).toBe(95);
    expect(calculateAccuracy(0, 0)).toBe(100);
  });

  it('hashes identical passages deterministically', () => {
    expect(hashPassage('hello world')).toBe(hashPassage('  hello world  '));
    expect(hashPassage('hello')).not.toBe(hashPassage('world'));
  });
});

import { calcMarkerPct } from '../lib/ghostEngine';
import { getDailyPassage, PASSAGES } from '../data/passages';
import { isSoundEnabled, setSoundEnabled } from '../lib/soundEngine';

describe('TypingGhost Update 2 helpers', () => {
  it('calculates runner marker percentage accurately', () => {
    expect(calcMarkerPct(0, 100)).toBe(0);
    expect(calcMarkerPct(25, 100)).toBe(25);
    expect(calcMarkerPct(120, 100)).toBe(100);
  });

  it('selects daily passage deterministically for a given date', () => {
    const d1 = new Date('2026-12-28T08:00:00Z');
    const d2 = new Date('2026-12-28T23:00:00Z');
    expect(PASSAGES.length).toBeGreaterThanOrEqual(20);
    expect(getDailyPassage(d1).id).toBe(getDailyPassage(d2).id);
  });

  it('persists sound mute toggle in storage', () => {
    const store = new Map<string, string>();
    const mockStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
    };
    expect(isSoundEnabled(mockStorage)).toBe(true);
    setSoundEnabled(false, mockStorage);
    expect(isSoundEnabled(mockStorage)).toBe(false);
    setSoundEnabled(true, mockStorage);
    expect(isSoundEnabled(mockStorage)).toBe(true);
  });
});

import { pickAward } from '../lib/awards';

describe('TypingGhost Update 3 awards', () => {
  it('picks comedic award titles from performance stats', () => {
    expect(pickAward({ won: true, diffSec: 4, accuracy: 95, wpm: 60, hadComeback: false }).title).toBe('Ghost Got Spooked');
    expect(pickAward({ won: true, diffSec: 1, accuracy: 96, wpm: 65, hadComeback: true }).title).toBe('Comeback Kid');
    expect(pickAward({ won: false, diffSec: 2, accuracy: 80, wpm: 50, hadComeback: false }).title).toBe('Oops-Prone');
    expect(pickAward({ won: false, diffSec: 1, accuracy: 98, wpm: 80, hadComeback: false }).title).toBe('Fastest Fingers');
  });
});

import { pickRandomPassage } from '../data/passages';
import { COMMON_WORDS, calcRawWpm, calcTimeTrialWpm, generateWordBatch } from '../lib/wordStream';

describe('TypingGhost Update 4 Time Trial & Shuffle', () => {
  it('passage shuffle never repeats the immediately previous passage', () => {
    const store = new Map<string, string>();
    const mockStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
    };
    let prev = '';
    for (let i = 0; i < 20; i++) {
      const next = pickRandomPassage(prev || undefined, mockStorage);
      expect(next.id).not.toBe(prev);
      prev = next.id;
    }
  });

  it('word stream has >=200 common words and generates varied batches', () => {
    expect(COMMON_WORDS.length).toBeGreaterThanOrEqual(200);
    const seen = new Set<string>();
    for (let i = 0; i < 20; i++) {
      seen.add(generateWordBatch(12).join(' '));
    }
    expect(seen.size).toBeGreaterThan(1);
  });

  it('calculates Time Trial WPM and raw WPM accurately', () => {
    expect(calcTimeTrialWpm(300, 120000)).toBe(30); // 60 words / 2 min = 30 WPM
    expect(calcRawWpm(360, 120000)).toBe(36);
  });
});
