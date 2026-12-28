import type { Difficulty } from '../types';

export const EASY_WORDS = [
  'apple', 'baker', 'chair', 'dance', 'eagle', 'flame', 'grape', 'happy', 'igloo', 'jolly',
  'karma', 'lemon', 'magic', 'noble', 'ocean', 'piano', 'quiet', 'river', 'sunny', 'table',
  'urban', 'vivid', 'water', 'xenon', 'youth', 'zebra', 'amber', 'brave', 'cloud', 'dream',
  'earth', 'frost', 'glide', 'heart', 'ivory', 'jewel', 'kneel', 'light', 'mango', 'north',
  'olive', 'pearl', 'quest', 'robin', 'smile', 'tiger', 'unity', 'valor', 'wheat', 'yield',
  'acorn', 'beach', 'cabin', 'daisy', 'ember', 'fairy', 'giant', 'honey', 'index', 'jaunt',
  'kayak', 'latch', 'maple', 'nurse', 'orbit', 'penny', 'quilt', 'ridge', 'stone', 'train',
  'under', 'verse', 'waltz', 'yacht', 'zesty', 'angel', 'bloom', 'cedar', 'delta', 'epoch',
  'flute', 'grain', 'haven', 'image', 'jumbo', 'koala', 'linen', 'melon', 'novel', 'otter',
  'peach', 'quart', 'reign', 'scale', 'thorn', 'upper', 'vocal', 'whale', 'young', 'zonal',
  'alarm', 'bench', 'crisp', 'dwell', 'equal', 'feast', 'globe', 'haste', 'ideal', 'joint',
  'karma', 'laser', 'march', 'ninth', 'onion', 'plaza', 'quick', 'rally', 'scout', 'tulip',
  'usual', 'valid', 'waste', 'xerox', 'yearn', 'zoned', 'attic', 'bliss', 'coral', 'dough',
  'evoke', 'flock', 'grasp', 'hinge', 'inlet', 'joker', 'knack', 'ledge', 'mirth', 'nudge',
  'oxide', 'plank', 'quirk', 'roast', 'slate', 'trend', 'umbra', 'vigor', 'woven', 'zinger',
];

export const MEDIUM_WORDS = [
  'abstract', 'balanced', 'calendar', 'daughter', 'elephant', 'feedback', 'generous', 'harbor',
  'imagine', 'journey', 'keyboard', 'laughter', 'marathon', 'notebook', 'obstacle', 'parallel',
  'question', 'remember', 'sandwich', 'treasure', 'umbrella', 'vacation', 'wandered', 'yielding',
  'zealous', 'accurate', 'backbone', 'campaign', 'daylight', 'enormous', 'familiar', 'gradient',
  'heritage', 'incident', 'junction', 'kindness', 'language', 'magnetic', 'navigate', 'occasion',
  'patience', 'quantity', 'reaction', 'schedule', 'thousand', 'universe', 'valuable', 'whisper',
  'all-time', 'well-made', 'self-care', 'up-to-date', 'co-author', 're-enter', 'mid-week', 'non-stop',
  'two-fold', 'long-term', 'high-end', 'low-key', 'fast-food', 'open-air', 'full-size', 'part-time',
  "don't", "won't", "can't", "it's", "we're", "they've", "you'll", "shouldn't", "couldn't", "wouldn't",
  'adventure', 'blueprint', 'challenge', 'discovery', 'education', 'framework', 'gathering', 'happiness',
  'influence', 'knowledge', 'landscape', 'mechanism', 'narrative', 'operation', 'principle', 'quotation',
  'reference', 'signature', 'technique', 'underline', 'variation', 'wilderness', 'yesterday', 'abundance',
  'brilliant', 'character', 'dedicated', 'effective', 'fantastic', 'gratitude', 'harmonize', 'important',
  'justified', 'kept-clean', 'labyrinth', 'magnitude', 'necessary', 'organized', 'practical', 'qualified',
  'resilient', 'stability', 'threshold', 'universal', 'vibrantly', 'wholesome', 'xpression', 'yearning',
  'zigzagged', 'almanac', 'boundary', 'catalyst', 'database', 'estimate', 'fraction', 'geometry',
  'hardware', 'internet', 'java-like', 'kilobyte', 'logic-kit', 'metadata', 'network', 'overflow',
  'protocol', 'querying', 'register', 'software', 'terminal', 'uploaded', 'variable', 'workflow',
  'velocity', 'workshop', 'yearbook', 'zealotry', 'backpack', 'capstone',
];

export const HARD_WORDS = [
  'Accommodate', 'Bureaucracy', 'Conscientious', 'Dichotomy', 'Ephemeral', 'Fluorescent', 'Garrulous', 'Hierarchy',
  'Idiosyncrasy', 'Juxtaposition', 'Kaleidoscope', 'Labyrinthine', 'Metamorphosis', 'Nomenclature', 'Obfuscate', 'Paradigm',
  'Quintessential', 'Recalcitrant', 'Serendipity', 'Transcendent', 'Ubiquitous', 'Vicissitude', 'Wunderkind', 'Xenophobia',
  'Zephyr-99', 'A@B#2026', 'C++(v20)', 'Debug#42', 'Error@Line8', 'Fn(x,y)&z', 'Hash#9F3A', 'Index[0..9]',
  'JSON.parse()', 'Key=Val&7', 'Loop(i=0)', 'Max@100%', 'Node#18.4', 'Opt(a|b)', 'Port:8080', 'Query?q=1',
  'Regex/[a-z]/', 'Sync#24/7', 'Token@Auth', 'UUID-4F9A', 'Var_1=99', 'Web3&AI', 'XML<tag/>', 'Zero(0x00)',
  'Algorithmic', 'Bibliophile', 'Camouflage', 'Deteriorate', 'Exaggerate', 'Fahrenheit', 'Guarantee', 'Hemorrhage',
  'Inoculate', 'Judgmental', 'Knowledgeable', 'Liaison', 'Maintenance', 'Necessary', 'Occurrence', 'Perseverance',
  'Questionnaire', 'Recommend', 'Sacrilegious', 'Threshold', 'Unanimous', 'Vacuum-seal', 'Wednesday', 'Xylophone',
  'Yield@12%', 'Zygote#01', 'Asymptotic', 'Bourgeoisie', 'Chiaroscuro', 'Doppelganger', 'Equilibrium', 'Flabbergast',
  'Gobbledygook', 'Hypotenuse', 'Incandescent', 'Jurisprudence', 'Knickknack', 'Luminescence', 'Mnemonic', 'Narcissistic',
  'Onomatopoeia', 'Pseudonym', 'Quarantine', 'Rendezvous', 'Silhouette', 'Tsunami', 'Unscrupulous', 'Ventriloquist',
  'Whimsical', 'Xerophyte', 'Yachtsman', 'Zoroastrian', '50%-off!', '3.14159*', '2^10=1024', 'A&B(C)',
  '#FF5A36', '@user_01', 'v2.4.9-rc1', 'chmod+x', 'grep-rn', 'sudo!!', '404:NotFound', '200:OK',
  'Chameleon', 'Chrysanthemum', 'Connoisseur', 'Desiccate', 'Ecstasy', 'Fuchsia', 'Gubernatorial', 'Hors-doeuvre',
  'Indictable', 'Jejune', 'Kowtow', 'Logorrhea', 'Maelstrom', 'Nauseous', 'Ostensible', 'Pharaoh',
  'Quixotic', 'Resuscitate', 'Schadenfreude', 'Triskaidekaphobia', 'Uxorious', 'Vituperate', 'Wainscoting', 'Xanthic',
  'Yesteryear', 'Zeitgeist', 'Bespoke#7', 'Cipher@9', 'Delta(x)', 'Epsilon', 'Fibonacci', 'Gaussian',
  'Hyperbolic', 'Isomorphic', 'Juggernaut', 'Krypton@3', 'Lambda(x)', 'Matrix[4]', 'Newton#1', 'Omega&9',
];

export interface CodeSnippet {
  id: string;
  language: 'Python' | 'JavaScript' | 'Java' | 'C';
  text: string;
}

export const CODE_SNIPPETS: CodeSnippet[] = [
  { id: 'py-1', language: 'Python', text: 'def sum_even(nums):\n    total = 0\n    for n in nums:\n        if n % 2 == 0:\n            total += n\n    return total' },
  { id: 'py-2', language: 'Python', text: 'def binary_search(arr, target):\n    low, high = 0, len(arr) - 1\n    while low <= high:\n        mid = (low + high) // 2\n        if arr[mid] == target:\n            return mid\n        elif arr[mid] < target:\n            low = mid + 1\n        else:\n            high = mid - 1\n    return -1' },
  { id: 'py-3', language: 'Python', text: 'class LRUCache:\n    def __init__(self, cap):\n        self.cap = cap\n        self.data = {}\n    def get(self, key):\n        if key not in self.data:\n            return -1\n        return self.data[key]' },
  { id: 'py-4', language: 'Python', text: 'def group_by_len(words):\n    groups = {}\n    for w in words:\n        k = len(w)\n        groups.setdefault(k, []).append(w)\n    return groups' },
  { id: 'py-5', language: 'Python', text: 'def is_prime(n):\n    if n < 2:\n        return False\n    for i in range(2, int(n ** 0.5) + 1):\n        if n % i == 0:\n            return False\n    return True' },
  { id: 'py-6', language: 'Python', text: 'def merge_sorted(a, b):\n    res, i, j = [], 0, 0\n    while i < len(a) and j < len(b):\n        if a[i] <= b[j]:\n            res.append(a[i]); i += 1\n        else:\n            res.append(b[j]); j += 1\n    return res + a[i:] + b[j:]' },

  { id: 'js-1', language: 'JavaScript', text: 'function maxSubarray(nums) {\n  let best = nums[0];\n  let cur = 0;\n  for (const n of nums) {\n    cur = Math.max(n, cur + n);\n    best = Math.max(best, cur);\n  }\n  return best;\n}' },
  { id: 'js-2', language: 'JavaScript', text: 'function debounce(fn, delay) {\n  let timer = null;\n  return (...args) => {\n    if (timer) clearTimeout(timer);\n    timer = setTimeout(() => {\n      fn(...args);\n    }, delay);\n  };\n}' },
  { id: 'js-3', language: 'JavaScript', text: 'class Stack {\n  constructor() {\n    this.items = [];\n  }\n  push(v) { this.items.push(v); }\n  pop() { return this.items.pop(); }\n  peek() { return this.items[this.items.length - 1]; }\n}' },
  { id: 'js-4', language: 'JavaScript', text: 'async function fetchWithRetry(url, tries = 3) {\n  for (let i = 0; i < tries; i++) {\n    const res = await fetch(url);\n    if (res.ok) return res.json();\n  }\n  throw new Error("All retries failed");\n}' },
  { id: 'js-5', language: 'JavaScript', text: 'function groupBy(list, keyFn) {\n  return list.reduce((acc, item) => {\n    const k = keyFn(item);\n    (acc[k] ??= []).push(item);\n    return acc;\n  }, {});\n}' },
  { id: 'js-6', language: 'JavaScript', text: 'function flatten(arr) {\n  const out = [];\n  for (const item of arr) {\n    if (Array.isArray(item)) out.push(...flatten(item));\n    else out.push(item);\n  }\n  return out;\n}' },

  { id: 'java-1', language: 'Java', text: 'public int binarySearch(int[] a, int target) {\n  int lo = 0, hi = a.length - 1;\n  while (lo <= hi) {\n    int mid = lo + (hi - lo) / 2;\n    if (a[mid] == target) return mid;\n    if (a[mid] < target) lo = mid + 1;\n    else hi = mid - 1;\n  }\n  return -1;\n}' },
  { id: 'java-2', language: 'Java', text: 'public int factorial(int n) {\n  int res = 1;\n  for (int i = 2; i <= n; i++) {\n    res *= i;\n  }\n  return res;\n}' },
  { id: 'java-3', language: 'Java', text: 'public String reverse(String s) {\n  StringBuilder sb = new StringBuilder();\n  for (int i = s.length() - 1; i >= 0; i--) {\n    sb.append(s.charAt(i));\n  }\n  return sb.toString();\n}' },
  { id: 'java-4', language: 'Java', text: 'class Counter {\n  private int count = 0;\n  public void inc() {\n    count++;\n  }\n  public int get() { return count; }\n}' },
  { id: 'java-5', language: 'Java', text: 'public int maxVal(int[] nums) {\n  int best = nums[0];\n  for (int n : nums) {\n    if (n > best) best = n;\n  }\n  return best;\n}' },
  { id: 'java-6', language: 'Java', text: 'public boolean isPalindrome(String s) {\n  int l = 0, r = s.length() - 1;\n  while (l < r) {\n    if (s.charAt(l++) != s.charAt(r--)) return false;\n  }\n  return true;\n}' },

  { id: 'c-1', language: 'C', text: 'int gcd(int a, int b) {\n  while (b != 0) {\n    int t = b;\n    b = a % b;\n    a = t;\n  }\n  return a;\n}' },
  { id: 'c-2', language: 'C', text: 'int sum_array(const int *arr, int n) {\n  int total = 0;\n  for (int i = 0; i < n; i++) {\n    total += arr[i];\n  }\n  return total;\n}' },
  { id: 'c-3', language: 'C', text: 'void swap(int *a, int *b) {\n  int tmp = *a;\n  *a = *b;\n  *b = tmp;\n}' },
  { id: 'c-4', language: 'C', text: 'int max_in_arr(const int *a, int n) {\n  int best = a[0];\n  for (int i = 1; i < n; i++) {\n    if (a[i] > best) best = a[i];\n  }\n  return best;\n}' },
  { id: 'c-5', language: 'C', text: 'struct Node {\n  int val;\n  struct Node *next;\n};\nint get_val(struct Node *n) {\n  return n ? n->val : 0;\n}' },
  { id: 'c-6', language: 'C', text: 'int count_bits(unsigned int x) {\n  int count = 0;\n  while (x > 0) {\n    count += x & 1;\n    x >>= 1;\n  }\n  return count;\n}' },
];

export interface GeneratedPassage {
  title: string;
  difficulty: Difficulty;
  text: string;
  language?: string;
  hashKey: string;
}

const lastOutputByDiff = new Map<string, string>();

function pickUniqueWords(pool: string[], count: number): string[] {
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy.slice(0, Math.min(count, copy.length));
}

export function generatePassageForDifficulty(diff: Difficulty | 'All'): GeneratedPassage {
  const resolved: Difficulty =
    diff === 'All'
      ? (['Easy', 'Medium', 'Hard', 'Code'] as const)[Math.floor(Math.random() * 4)]!
      : diff;

  if (resolved === 'Code') {
    const lastId = lastOutputByDiff.get('Code');
    const pool = CODE_SNIPPETS.filter((s) => s.id !== lastId);
    const picked = pool[Math.floor(Math.random() * pool.length)] ?? CODE_SNIPPETS[0]!;
    lastOutputByDiff.set('Code', picked.id);
    return {
      title: `${picked.language} Snippet`,
      difficulty: 'Code',
      language: picked.language,
      text: picked.text,
      hashKey: `code:${picked.language}:${picked.id}`,
    };
  }

  const pool = resolved === 'Easy' ? EASY_WORDS : resolved === 'Medium' ? MEDIUM_WORDS : HARD_WORDS;
  const count = resolved === 'Hard' ? 32 : 26;
  let text = '';
  for (let attempt = 0; attempt < 5; attempt++) {
    const words = pickUniqueWords(pool, count);
    if (resolved === 'Medium') {
      text = words
        .map((w, i) => (i > 0 && i % 7 === 0 ? `${w},` : w))
        .join(' ') + '.';
    } else {
      text = words.join(' ');
    }
    if (text !== lastOutputByDiff.get(resolved)) break;
  }
  lastOutputByDiff.set(resolved, text);
  return {
    title: `${resolved} Run`,
    difficulty: resolved,
    text,
    hashKey: text,
  };
}
