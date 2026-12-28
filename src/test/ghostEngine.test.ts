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
