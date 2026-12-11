#!/usr/bin/env node
/**
 * Gera os ícones do site (favicon, apple-touch, PWA e maskable) a partir do monograma "ED"
 * no tema Retrowave v2, usando as cores dos tokens gerados.
 */
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { createElement as h } from 'react';

const require = createRequire(import.meta.url);
const { ImageResponse } = require('next/og');

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tokensSrc = await readFile(path.join(root, 'tokens/tokens.generated.ts'), 'utf8');
const tokens = JSON.parse(tokensSrc.slice(tokensSrc.indexOf('{'), tokensSrc.lastIndexOf('} as const') + 1));
const c = tokens.color;
const vcr = await readFile(path.join(root, 'assets/fonts/VCR_OSD_Mono.ttf'));

function mark(size, { padding = 0, radius = 0 } = {}) {
  const inner = size - padding * 2;
  return h(
    'div',
    {
      style: {
        width: size,
        height: size,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: c['bg-void'],
        borderRadius: radius,
      },
    },
    h(
      'div',
      {
        style: {
          width: inner,
          height: inner,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundImage: `linear-gradient(to bottom, ${c['scene-sky-mid']}, ${c['scene-sky-horizon']})`,
          borderRadius: radius,
        },
      },
      h('div', { style: { fontFamily: 'VCR OSD Mono', fontSize: inner * 0.46, fontWeight: 400, color: c['text-primary'], lineHeight: 1, letterSpacing: inner * 0.01 } }, 'ED'),
      h('div', { style: { width: inner * 0.56, height: Math.max(2, inner * 0.05), marginTop: inner * 0.06, backgroundColor: c['neon-magenta'], display: 'flex' } }),
    ),
  );
}

async function png(file, size, opts) {
  const res = new ImageResponse(mark(size, opts), {
    width: size,
    height: size,
    fonts: [{ name: 'VCR OSD Mono', data: vcr, weight: 400, style: 'normal' }],
  });
  await writeFile(path.join(root, 'public', file), Buffer.from(await res.arrayBuffer()));
  console.log('ícone', file);
}

await png('icons/icon-192.png', 192, { radius: 36 });
await png('icons/icon-512.png', 512, { radius: 96 });
await png('icons/icon-maskable-512.png', 512, { padding: 0 });
await png('apple-touch-icon.png', 180, {});
await png('icons/favicon-32.png', 32, {});
await png('icons/favicon-16.png', 16, {});
execFileSync('magick', [
  path.join(root, 'public/icons/favicon-16.png'),
  path.join(root, 'public/icons/favicon-32.png'),
  path.join(root, 'public/favicon.ico'),
]);
console.log('ícone favicon.ico');
