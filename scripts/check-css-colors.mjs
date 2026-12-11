#!/usr/bin/env node
// Falha se algum CSS do projeto (exceto os tokens gerados) usar cor literal em vez de token.
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIRS = ['app', 'components', 'styles'];
const ALLOW = new Set(['styles/tokens.generated.css']);
const PATTERN = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![0-9a-zA-Z_-])|\b(?:rgba?|hsla?|oklch|oklab)\(/;

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true }).catch(() => [])) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else if (entry.name.endsWith('.css')) yield full;
  }
}

const problems = [];
for (const dir of DIRS) {
  for await (const file of walk(path.join(root, dir))) {
    const rel = path.relative(root, file);
    if (ALLOW.has(rel)) continue;
    const lines = (await readFile(file, 'utf8')).split('\n');
    lines.forEach((line, i) => {
      const code = line.replace(/\/\*.*?\*\//g, '');
      if (PATTERN.test(code)) problems.push(`${rel}:${i + 1}: ${line.trim()}`);
    });
  }
}

if (problems.length) {
  console.error('Cores literais em CSS (use tokens):\n' + problems.join('\n'));
  process.exit(1);
}
console.log('check-css-colors ok');
