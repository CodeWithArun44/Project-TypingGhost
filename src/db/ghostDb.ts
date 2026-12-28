import Dexie, { type Table } from 'dexie';
import type { GhostRecording, TimeTrialResult } from '../types';

class TypingGhostDB extends Dexie {
  ghosts!: Table<GhostRecording, string>;
  timeTrials!: Table<TimeTrialResult, string>;

  constructor() {
    super('typing-ghost-db');
    this.version(1).stores({
      ghosts: 'passageHash, recordedAt, wpm',
    });
    this.version(2).stores({
      ghosts: 'passageHash, recordedAt, wpm',
      timeTrials: 'id, recordedAt, wpm',
    });
  }
}

export const db = new TypingGhostDB();
