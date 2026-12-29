import fs from 'node:fs';
import path from 'node:path';

const src = fs.readFileSync(path.resolve('src/lib/passageGenerator.ts'), 'utf8');
const match = src.match(/export const CODE_SNIPPETS:[^=]*=\s*(\[[\s\S]*?\]);/);
if (!match) {
  console.error('Could not locate CODE_SNIPPETS in src/lib/passageGenerator.ts');
  process.exit(1);
}

// Check for any non-ASCII printable character (outside 0x20-0x7E and \n)
const badChars = [];
const lines = match[1].split('\n');
lines.forEach((line, idx) => {
  for (let i = 0; i < line.length; i++) {
    const code = line.charCodeAt(i);
    if ((code < 32 || code > 126) && code !== 10 && code !== 13) {
      badChars.push({ line: idx + 1, char: line[i], code });
    }
  }
});

if (badChars.length > 0) {
  console.error('Non-keyboard-typable characters found in CODE_SNIPPETS:', badChars);
  process.exit(1);
}

console.log('All 24 CODE_SNIPPETS contain only standard ASCII keyboard-typable characters.');
