#!/usr/bin/env node
/**
 * Gera os artefatos de estilo a partir de tokens/retrowave.tokens.json (DTCG).
 *
 *   node scripts/tokens.mjs build   -> escreve styles/tokens.generated.css e tokens/tokens.generated.ts
 *   node scripts/tokens.mjs check   -> falha (exit 1) se os arquivos commitados divergirem da fonte
 */
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import StyleDictionary from 'style-dictionary';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = path.join(root, 'tokens/retrowave.tokens.json');
const CSS_OUT = path.join(root, 'styles/tokens.generated.css');
const TS_OUT = path.join(root, 'tokens/tokens.generated.ts');
const HEADER = 'Gerado por scripts/tokens.mjs a partir de tokens/retrowave.tokens.json. Não editar à mão.';

async function loadTokens() {
  const sd = new StyleDictionary({
    source: [SOURCE],
    log: { verbosity: 'silent', warnings: 'disabled' },
    platforms: {
      css: {
        transforms: ['name/kebab', 'fontFamily/css', 'shadow/css/shorthand', 'cubicBezier/css'],
      },
    },
  });
  const { allTokens } = await sd.getPlatformTokens('css');
  return allTokens;
}

/** Caminho do token sem o primeiro segmento (categoria). */
const rest = (token) => token.path.slice(1).join('-');
const val = (token) => token.$value ?? token.value;

function buildCss(tokens) {
  const theme = [];
  const rootVars = [];
  const utilities = [];

  theme.push('  --color-*: initial;');
  for (const t of tokens) {
    const [category, group] = t.path;
    const v = val(t);
    switch (category) {
      case 'color':
        theme.push(`  --color-${rest(t)}: ${v};`);
        break;
      case 'font':
        if (group === 'family') theme.push(`  --font-${t.path[2]}: ${v};`);
        break;
      case 'spacing':
        if (t.path[1] === 'base') theme.push(`  --spacing: ${v};`);
        else if (t.path[1] === 'container') theme.push(`  --container-site: ${v};`);
        else theme.push(`  --spacing-${rest(t)}: ${v};`);
        break;
      case 'radius':
        theme.push(`  --radius-${rest(t)}: ${v};`);
        break;
      case 'shadow':
        theme.push(`  --shadow-${rest(t)}: ${v};`);
        break;
      case 'text-shadow':
        theme.push(`  --text-shadow-${rest(t)}: ${v};`);
        break;
      case 'motion':
        if (group === 'easing') theme.push(`  --ease-${t.path[2]}: ${v};`);
        else rootVars.push(`  --duration-${t.path[2]}: ${v};`);
        break;
      case 'breakpoint':
        if (t.path[1] !== 'mobile-frame') theme.push(`  --breakpoint-${rest(t)}: ${v};`);
        else rootVars.push(`  --layout-mobile-frame: ${v};`);
        break;
      case 'typography': {
        const textCase = t.$extensions?.figma?.textCase;
        const lines = [
          `  font-family: ${Array.isArray(v.fontFamily) ? v.fontFamily.join(', ') : v.fontFamily};`,
          `  font-weight: ${v.fontWeight};`,
          `  font-size: ${v.fontSize};`,
          `  line-height: ${v.lineHeight};`,
          `  letter-spacing: ${v.letterSpacing};`,
        ];
        if (textCase === 'UPPER') lines.push('  text-transform: uppercase;');
        utilities.push(`@utility type-${rest(t)} {\n${lines.join('\n')}\n}`);
        break;
      }
      default:
        break;
    }
  }

  return [
    `/* ${HEADER} */`,
    '',
    `@theme static {\n${theme.join('\n')}\n}`,
    '',
    `:root {\n${rootVars.join('\n')}\n}`,
    '',
    utilities.join('\n\n'),
    '',
  ].join('\n');
}

function buildTs(tokens) {
  const out = {};
  for (const t of tokens) {
    const [category, ...restPath] = t.path;
    out[category] ??= {};
    out[category][restPath.join('-')] = val(t);
  }
  return `// ${HEADER}\n\nexport const tokens = ${JSON.stringify(out, null, 2)} as const;\n\nexport type Tokens = typeof tokens;\n`;
}

async function main() {
  const mode = process.argv[2] ?? 'build';
  const tokens = await loadTokens();
  const css = buildCss(tokens);
  const ts = buildTs(tokens);

  if (mode === 'build') {
    await writeFile(CSS_OUT, css);
    await writeFile(TS_OUT, ts);
    console.log(`tokens: ${tokens.length} tokens -> ${path.relative(root, CSS_OUT)}, ${path.relative(root, TS_OUT)}`);
    return;
  }

  if (mode === 'check') {
    const drift = [];
    for (const [file, expected] of [
      [CSS_OUT, css],
      [TS_OUT, ts],
    ]) {
      const current = await readFile(file, 'utf8').catch(() => '');
      if (current !== expected) drift.push(path.relative(root, file));
    }
    if (drift.length) {
      console.error(`tokens:check falhou — arquivos fora de sincronia com a fonte: ${drift.join(', ')}`);
      console.error('Rode `npm run tokens:build` e commite o resultado.');
      process.exit(1);
    }
    console.log('tokens:check ok');
    return;
  }

  console.error(`Modo desconhecido: ${mode}`);
  process.exit(2);
}

await main();
