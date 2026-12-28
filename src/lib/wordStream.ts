export const COMMON_WORDS = [
  'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'it',
  'for', 'not', 'on', 'with', 'he', 'as', 'you', 'do', 'at', 'this',
  'but', 'his', 'by', 'from', 'they', 'we', 'say', 'her', 'she', 'or',
  'an', 'will', 'my', 'one', 'all', 'would', 'there', 'their', 'what', 'so',
  'up', 'out', 'if', 'about', 'who', 'get', 'which', 'go', 'me', 'when',
  'make', 'can', 'like', 'time', 'no', 'just', 'him', 'know', 'take', 'people',
  'into', 'year', 'your', 'good', 'some', 'could', 'them', 'see', 'other', 'than',
  'then', 'now', 'look', 'only', 'come', 'its', 'over', 'think', 'also', 'back',
  'after', 'use', 'two', 'how', 'our', 'work', 'first', 'well', 'way', 'even',
  'new', 'want', 'because', 'any', 'these', 'give', 'day', 'most', 'us', 'is',
  'are', 'was', 'were', 'been', 'has', 'had', 'did', 'does', 'doing', 'made',
  'find', 'here', 'thing', 'many', 'long', 'very', 'much', 'before', 'great', 'where',
  'right', 'too', 'mean', 'old', 'same', 'tell', 'boy', 'follow', 'came', 'show',
  'around', 'form', 'three', 'small', 'set', 'put', 'end', 'again', 'off', 'play',
  'spell', 'air', 'away', 'animal', 'house', 'point', 'page', 'letter', 'mother', 'answer',
  'found', 'study', 'still', 'learn', 'should', 'world', 'high', 'every', 'near', 'add',
  'food', 'between', 'own', 'below', 'country', 'plant', 'last', 'school', 'father', 'keep',
  'tree', 'never', 'start', 'city', 'earth', 'eye', 'light', 'thought', 'head', 'under',
  'story', 'saw', 'left', 'few', 'while', 'along', 'might', 'close', 'something', 'seem',
  'next', 'hard', 'open', 'example', 'begin', 'life', 'always', 'those', 'both', 'paper',
  'together', 'got', 'group', 'often', 'run', 'important', 'until', 'children', 'side', 'feet',
  'car', 'mile', 'night', 'walk', 'white', 'sea', 'began', 'grow', 'took', 'river',
  'four', 'carry', 'state', 'once', 'book', 'hear', 'stop', 'without', 'second', 'later',
];

export function generateWordBatch(count = 40): string[] {
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    out.push(COMMON_WORDS[Math.floor(Math.random() * COMMON_WORDS.length)]!);
  }
  return out;
}

export function calcTimeTrialWpm(correctChars: number, elapsedMs: number): number {
  if (elapsedMs <= 0 || correctChars <= 0) return 0;
  return Math.round(correctChars / 5 / (elapsedMs / 60000));
}

export function calcRawWpm(totalChars: number, elapsedMs: number): number {
  if (elapsedMs <= 0 || totalChars <= 0) return 0;
  return Math.round(totalChars / 5 / (elapsedMs / 60000));
}
