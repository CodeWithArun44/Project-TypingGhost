import type { Passage } from '../types';

export const PASSAGES: Passage[] = [
  {
    id: 'quote-1',
    title: 'Simplicity',
    category: 'quote',
    text: 'Simplicity is about subtracting the obvious and adding the meaningful.',
  },
  {
    id: 'quote-2',
    title: 'Speed & Precision',
    category: 'quote',
    text: 'Slow is smooth, and smooth is fast when every keystroke counts.',
  },
  {
    id: 'quote-3',
    title: 'Focus',
    category: 'quote',
    text: 'Do not watch the clock; do what it does and keep moving forward.',
  },
  {
    id: 'prose-1',
    title: 'Morning Rain',
    category: 'prose',
    text: 'The street outside was quiet except for the steady tapping of rain against the tin roof, a rhythm that made every thought feel sharper.',
  },
  {
    id: 'prose-2',
    title: 'Midnight Train',
    category: 'prose',
    text: 'A distant whistle echoed across the valley as the last train pulled away from the platform, leaving only warmamber lights on wet stone.',
  },
  {
    id: 'twister-1',
    title: 'Sixty Six',
    category: 'twister',
    text: 'Sixty six sick chicks sit on six slick sticks, clicking quick rhythms.',
  },
  {
    id: 'twister-2',
    title: 'Betty Botter',
    category: 'twister',
    text: 'Betty Botter bought some butter, but she said the butter is bitter.',
  },
  {
    id: 'code-1',
    title: 'Binary Search',
    category: 'code',
    text: 'const mid = Math.floor((low + high) / 2); if (arr[mid] === target) return mid;',
  },
  {
    id: 'code-2',
    title: 'Async Fetch',
    category: 'code',
    text: 'const res = await fetch(url); if (!res.ok) throw new Error("Request failed");',
  },
  {
    id: 'quote-4',
    title: 'Practice',
    category: 'quote',
    text: 'We are what we repeatedly do. Excellence, then, is not an act, but a habit.',
  },
];
