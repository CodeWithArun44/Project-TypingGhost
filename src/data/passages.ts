import type { Passage } from '../types';

export const PASSAGES: Passage[] = [
  { id: 'quote-1', title: 'Simplicity', category: 'quote', difficulty: 'Easy', text: 'Simplicity is about subtracting the obvious and adding the meaningful.' },
  { id: 'quote-2', title: 'Speed & Precision', category: 'quote', difficulty: 'Easy', text: 'Slow is smooth, and smooth is fast when every keystroke counts.' },
  { id: 'quote-3', title: 'Focus', category: 'quote', difficulty: 'Easy', text: 'Do not watch the clock; do what it does and keep moving forward.' },
  { id: 'quote-4', title: 'Practice', category: 'quote', difficulty: 'Easy', text: 'We are what we repeatedly do. Excellence, then, is not an act, but a habit.' },
  { id: 'quote-5', title: 'Momentum', category: 'quote', difficulty: 'Easy', text: 'Start where you are, use what you have, and do what you can.' },
  { id: 'quote-6', title: 'Clarity', category: 'quote', difficulty: 'Easy', text: 'Clear thinking becomes clear writing when you remove every extra word.' },
  { id: 'prose-1', title: 'Morning Rain', category: 'prose', difficulty: 'Medium', text: 'The street outside was quiet except for the steady tapping of rain against the tin roof, a rhythm that made every thought feel sharper.' },
  { id: 'prose-2', title: 'Midnight Train', category: 'prose', difficulty: 'Medium', text: 'A distant whistle echoed across the valley as the last train pulled away from the platform, leaving only warm amber lights on wet stone.' },
  { id: 'prose-3', title: 'Harbor Fog', category: 'prose', difficulty: 'Medium', text: 'Boats rocked gently beside the wooden pier while early fishermen sorted their nets under a pale silver sky.' },
  { id: 'prose-4', title: 'Library Quiet', category: 'prose', difficulty: 'Medium', text: 'Pages turned softly in the sunlit reading room as dust motes drifted above rows of leather-bound encyclopedias.' },
  { id: 'prose-5', title: 'Mountain Trail', category: 'prose', difficulty: 'Medium', text: 'Every switchback revealed a wider horizon of pine ridges, cool wind, and granite peaks catching the afternoon sun.' },
  { id: 'twister-1', title: 'Sixty Six', category: 'twister', difficulty: 'Hard', text: 'Sixty six sick chicks sit on six slick sticks, clicking quick rhythms.' },
  { id: 'twister-2', title: 'Betty Botter', category: 'twister', difficulty: 'Hard', text: 'Betty Botter bought some butter, but she said the butter is bitter.' },
  { id: 'twister-3', title: 'Wristwatch', category: 'twister', difficulty: 'Hard', text: 'Which wristwatches are Swiss wristwatches? Six sharp sharks swam swiftly.' },
  { id: 'twister-4', title: 'Unique New York', category: 'twister', difficulty: 'Hard', text: 'Unique New York, you know you need unique New York every single week.' },
  { id: 'twister-5', title: 'Peter Piper', category: 'twister', difficulty: 'Hard', text: 'Peter Piper picked a peck of pickled peppers; how many pecks did Peter pick?' },
  { id: 'code-1', title: 'Binary Search', category: 'code', difficulty: 'Code', text: 'const mid = Math.floor((low + high) / 2); if (arr[mid] === target) return mid;' },
  { id: 'code-2', title: 'Async Fetch', category: 'code', difficulty: 'Code', text: 'const res = await fetch(url); if (!res.ok) throw new Error("Request failed");' },
  { id: 'code-3', title: 'Array Filter', category: 'code', difficulty: 'Code', text: 'const active = users.filter((u) => u.active && u.score >= 80).map((u) => u.name);' },
  { id: 'code-4', title: 'Debounce Hook', category: 'code', difficulty: 'Code', text: 'const timer = window.setTimeout(() => fn(...args), delayMs); return () => clearTimeout(timer);' },
];

export function getDailyPassage(date: Date = new Date()): Passage {
  const key = `${date.getUTCFullYear()}-${date.getUTCMonth() + 1}-${date.getUTCDate()}`;
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return PASSAGES[(h >>> 0) % PASSAGES.length] ?? PASSAGES[0]!;
}

const LAST_PASSAGE_KEY = 'typingghost-last-passage';

export function pickRandomPassage(
  excludeId?: string,
  storage: Pick<Storage, 'getItem' | 'setItem'> | null = typeof localStorage !== 'undefined' ? localStorage : null,
): Passage {
  let lastId = excludeId;
  if (!lastId) {
    try {
      lastId = storage?.getItem(LAST_PASSAGE_KEY) ?? undefined;
    } catch {
      lastId = undefined;
    }
  }
  const pool = PASSAGES.filter((p) => p.id !== lastId);
  const picked = pool[Math.floor(Math.random() * pool.length)] ?? PASSAGES[0]!;
  try {
    storage?.setItem(LAST_PASSAGE_KEY, picked.id);
  } catch {
    // ignore
  }
  return picked;
}
