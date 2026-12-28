export interface KeyEventRecord {
  /** Character typed, or 'Backspace' */
  ch: string;
  /** Elapsed milliseconds from the start of the attempt (performance.now()) */
  t: number;
}

export interface GhostRecording {
  passageHash: string;
  title: string;
  text: string;
  events: KeyEventRecord[];
  durationMs: number;
  wpm: number;
  accuracy: number;
  recordedAt: number;
}

export interface Passage {
  id: string;
  title: string;
  category: 'quote' | 'prose' | 'twister' | 'code';
  text: string;
}
