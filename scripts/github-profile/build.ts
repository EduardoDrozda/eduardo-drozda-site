/**
 * Gera o README do perfil do GitHub (repositório EduardoDrozda/EduardoDrozda): o GIF do cabeçalho
 * com o nome por cima e as imagens retrowave em SVG animado.
 * Uso: `npm run profile:build [-- <pasta do repositório do perfil>]` (padrão: ../EduardoDrozda,
 * ao lado deste repositório).
 */
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { skillCategories } from '@/content/skills';
import { ui } from '@/content/ui';
import { button, footerScene, sectionHeader, stackCard, ticker } from './assets';
import { headerGif } from './header-gif';
import { buildReadme, SECTIONS, type ReadmeAssets } from './readme';

const out = path.resolve(process.argv[2] ?? path.join(process.cwd(), '..', 'EduardoDrozda'));
const assetsDir = path.join(out, 'assets');
mkdirSync(assetsDir, { recursive: true });
// Remove imagens geradas antes (arquivos renomeados ou retirados não ficam órfãos).
for (const file of readdirSync(assetsDir))
  if (/\.(svg|gif)$/.test(file)) rmSync(path.join(assetsDir, file));

const written: Array<[string, number]> = [];
const write = (name: string, content: string) => {
  writeFileSync(path.join(assetsDir, name), content);
  written.push([name, Buffer.byteLength(content)]);
  return `assets/${name}`;
};

/** Um card por área da stack, todos com a mesma altura (a maior entre eles). */
function stackCards() {
  const core = ui.sections.stack.core.en;
  const height = Math.max(...skillCategories.map((c) => stackCard(c, core).height));
  return Object.fromEntries(
    skillCategories.map((c) => [c.id, write(`stack-${c.id}.svg`, stackCard(c, core, height).svg)]),
  );
}

const header = await headerGif(path.join(assetsDir, 'header.gif'));
written.push(['header.gif', header.bytes]);

const assets: ReadmeAssets = {
  header: 'assets/header.gif',
  buttons: {
    portfolio: write('button-portfolio.svg', button('primary', 'VIEW PORTFOLIO', 'right')),
    cv: write('button-cv.svg', button('secondary', 'DOWNLOAD CV', 'down')),
    linkedin: write('button-linkedin.svg', button('ghost', 'LINKEDIN', 'upRight')),
  },
  sections: {
    about: write('section-about.svg', sectionHeader(SECTIONS.about.label, SECTIONS.about.title)),
    stack: write('section-stack.svg', sectionHeader(SECTIONS.stack.label, SECTIONS.stack.title)),
  },
  ticker: write('ticker.svg', ticker()),
  stack: stackCards(),
  footer: write('footer.svg', footerScene('eduardodrozda.com')),
};

writeFileSync(path.join(out, 'README.md'), buildReadme(assets));

const kb = (b: number) => `${(b / 1024).toFixed(1)} KB`;
for (const [name, size] of written) console.log(`  assets/${name.padEnd(32)} ${kb(size)}`);
console.log(
  `README e ${written.length} imagens em ${out} (total ${kb(written.reduce((a, [, b]) => a + b, 0))})`,
);
