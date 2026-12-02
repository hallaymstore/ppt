import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const manifestPath = join(root, 'public', 'assets-manifest.sha256');
const lines = readFileSync(manifestPath, 'utf8').trim().split(/\r?\n/);

let verified = 0;
let failed = 0;

for (const line of lines) {
  if (!line.trim()) continue;
  const [expected, relPath] = line.trim().split(/\s+/);
  const fullPath = join(root, relPath);
  const actual = createHash('sha256').update(readFileSync(fullPath)).digest('hex');
  if (actual !== expected) {
    console.error(`MISMATCH: ${relPath}\n  expected: ${expected}\n  actual:   ${actual}`);
    failed++;
  } else {
    verified++;
  }
}

console.log(`Asset integrity check: ${verified} verified, ${failed} failed.`);
if (failed > 0) process.exit(1);
