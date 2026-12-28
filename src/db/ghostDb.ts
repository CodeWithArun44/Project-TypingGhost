import Dexie, { type Table } from 'dexie';
import type { GhostRecording } from '../types';

class TypingGhostDB extends Dexie {
  ghosts!: Table<GhostRecording, string>;

  constructor() {
    super('typing-ghost-db');
    this.version(1).stores({
      ghosts: 'passageHash, recordedAt, wpm',
    });
  }
}

export const db = new TypingGhostDB();
