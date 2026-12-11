/** Imagens SVG do README do perfil do GitHub, no tema Retrowave v2 do site. */
import { skillCategories, tickerItems, type SkillTone } from '@/content/skills';
import { tokens } from '@/tokens/tokens.generated';
import { SCENE_CSS, floor, haze, sceneDefs, sky, sunDisc, vhs } from './scene';
import {
  C,
  chip,
  chipRows,
  fonts,
  glowFilter,
  icon,
  measure,
  n,
  rgba,
  sparkle,
  svg,
  text,
} from './svg';

/** Largura das imagens de largura total (o README do perfil tem ~830 px). */
export const W = 840;

/* ------------------------------------------------------------------ */
/* Botões (iguais aos do hero do site)                                 */
/* ------------------------------------------------------------------ */

export function button(
  kind: 'primary' | 'secondary' | 'ghost',
  label: string,
  iconName: 'right' | 'down' | 'upRight',
) {
  const BW = 270;
  const BH = 54;
  const pad = 14;
  const w = BW + pad * 2;
  const h = BH + pad * 2;
  const id = `b-${kind}`;
  const size = 14;
  const iconSize = 17;
  const labelW = measure(label, size, 'bold', 1.4);
  const startX = w / 2 - (labelW + 10 + iconSize) / 2;
  const color = kind === 'secondary' ? C['neon-cyan'] : C['text-primary'];
  const shapes = {
    primary:
      `<linearGradient id="${id}-g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C['neon-magenta']}"/><stop offset="1" stop-color="${C['neon-purple']}"/></linearGradient>` +
      `<rect class="pg" x="${pad}" y="${pad}" width="${BW}" height="${BH}" rx="4" fill="url(#${id}-g)" filter="url(#${id}-glow)"/>`,
    secondary:
      `<rect x="${pad}" y="${pad}" width="${BW}" height="${BH}" rx="4" fill="${C['bg-void']}"/>` +
      `<rect x="${pad + 0.75}" y="${pad + 0.75}" width="${BW - 1.5}" height="${BH - 1.5}" rx="4" fill="${rgba(C['neon-cyan'], 0.06)}" stroke="${C['neon-cyan']}" stroke-width="1.5" filter="url(#${id}-glow)"/>`,
    ghost:
      `<rect x="${pad}" y="${pad}" width="${BW}" height="${BH}" rx="4" fill="${C['bg-void']}"/>` +
      `<rect x="${pad + 0.5}" y="${pad + 0.5}" width="${BW - 1}" height="${BH - 1}" rx="4" fill="${rgba(C['scene-white'], 0.04)}" stroke="${rgba(C['scene-white'], 0.16)}"/>`,
  };
  const glow =
    kind === 'primary'
      ? `<filter color-interpolation-filters="sRGB" id="${id}-glow" x="-20%" y="-60%" width="140%" height="220%"><feDropShadow dx="0" dy="5" stdDeviation="9" flood-color="${C['neon-magenta']}" flood-opacity=".45"/></filter>`
      : kind === 'secondary'
        ? glowFilter(`${id}-glow`, C['neon-cyan'], 6, 0.25)
        : '';
  const iconY = pad + BH / 2 - iconSize / 2;
  const iconX = startX + labelW + 10;
  const body =
    `<defs>${glow}</defs>${shapes[kind]}` +
    text(label, { x: startX, y: pad + BH / 2 + 5, size, font: 'bold', color, tracking: 1.4 }).svg +
    (iconName === 'down'
      ? `<g class="ab">${icon('down', iconX, iconY, iconSize, color)}</g>`
      : icon(iconName, iconX, iconY, iconSize, color));
  const css =
    '.ab{animation:ab 1.6s ease-in-out infinite}@keyframes ab{0%,100%{transform:translateY(-2px)}50%{transform:translateY(3px)}}' +
    '.pg{animation:pg 3s ease-in-out infinite alternate}@keyframes pg{from{opacity:.92}to{opacity:1}}';
  return svg({ width: w, height: h, title: label, css, body });
}

/* ------------------------------------------------------------------ */
/* Cabeçalho de seção: barra neon + rótulo mono + título VCR           */
/* ------------------------------------------------------------------ */

export function sectionHeader(label: string, title: string) {
  const H = 92;
  const id = 's';
  const body =
    `<defs>${glowFilter(`${id}-bar`, C['neon-magenta'], 3)}` +
    `<linearGradient id="${id}-bg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C['bg-deep']}"/><stop offset=".7" stop-color="${C['bg-void']}"/></linearGradient>` +
    `<linearGradient id="${id}-line" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C['neon-magenta']}"/><stop offset=".5" stop-color="${C['neon-purple']}"/><stop offset="1" stop-color="${C['neon-cyan']}" stop-opacity="0"/></linearGradient></defs>` +
    `<rect width="${W}" height="${H}" rx="14" fill="url(#${id}-bg)"/>` +
    `<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="14" fill="none" stroke="${rgba(C['scene-white'], 0.08)}"/>` +
    `<rect x="24" y="31" width="30" height="2" fill="${C['neon-magenta']}" filter="url(#${id}-bar)"/>` +
    text(label.toUpperCase(), {
      x: 66,
      y: 37,
      size: 13,
      font: 'vcr',
      color: C['neon-cyan'],
      tracking: 2.5,
    }).svg +
    text(title.toUpperCase(), {
      x: 24,
      y: 74,
      size: 28,
      font: 'vcr',
      color: C['text-primary'],
      tracking: 1,
    }).svg +
    `<rect x="24" y="${H - 1.5}" width="${W - 48}" height="1.5" fill="url(#${id}-line)" opacity=".6"/>`;
  return svg({ width: W, height: H, title: `${label}: ${title}`, body });
}

/* ------------------------------------------------------------------ */
/* Ticker de tecnologias (loop horizontal, como a faixa do hero)       */
/* ------------------------------------------------------------------ */

export function ticker() {
  const H = 60;
  const size = 15;
  const tracking = 3;
  const gap = 30;
  let copy = '';
  let x = 0;
  for (const item of tickerItems) {
    const t = text(item.label.toUpperCase(), {
      x,
      y: H / 2 + 5.5,
      size,
      font: 'vcr',
      color: 'ai' in item && item.ai ? C['neon-cyan'] : C['text-secondary'],
      tracking,
    });
    copy += t.svg;
    x += t.width + gap / 2;
    copy += `<path d="${sparkle(x, H / 2, 5.5)}" fill="${C['neon-magenta']}"/>`;
    x += gap / 2;
  }
  const loop = n(x);
  const duration = tokens.motion['duration-ticker'];
  const body =
    `<defs><linearGradient id="k-fade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".06" stop-color="#fff"/><stop offset=".94" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>` +
    `<mask id="k-mask"><rect width="${W}" height="${H}" fill="url(#k-fade)"/></mask><clipPath id="k-clip"><rect width="${W}" height="${H}" rx="12"/></clipPath></defs>` +
    `<rect width="${W}" height="${H}" rx="12" fill="${C['bg-deep']}"/>` +
    `<g clip-path="url(#k-clip)" mask="url(#k-mask)"><g class="tk"><g transform="translate(20 0)"><g id="k-copy">${copy}</g><use href="#k-copy" x="${loop}"/></g></g></g>` +
    `<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="12" fill="none" stroke="${rgba(C['neon-magenta'], 0.55)}"/>`;
  const css = `.tk{animation:tk ${duration} linear infinite}@keyframes tk{to{transform:translateX(-${loop}px)}}`;
  return svg({
    width: W,
    height: H,
    title: `Stack: ${tickerItems.map((i) => i.label).join(', ')}`,
    css,
    body,
  });
}

/* ------------------------------------------------------------------ */
/* Cards da stack (um por área, como a seção Stack do site)            */
/* ------------------------------------------------------------------ */

const TONES: Record<SkillTone, { color: string; text: string }> = {
  cyan: { color: C['neon-cyan'], text: C['neon-cyan'] },
  magenta: { color: C['neon-magenta'], text: C['neon-magenta'] },
  yellow: { color: C['sun-yellow'], text: C['sun-yellow'] },
  purple: { color: C['neon-purple'], text: C['neon-purple-soft'] },
  orange: { color: C['sun-orange'], text: C['sun-orange'] },
};

type Category = (typeof skillCategories)[number];

/**
 * Card de uma área da stack (dois por linha no README). `fixedHeight` iguala a altura dos cards
 * para as linhas da grade ficarem alinhadas.
 */
export function stackCard(category: Category, coreLabel: string, fixedHeight?: number) {
  const CW = 412;
  const pad = 24;
  const inner = CW - pad * 2;
  const tone = TONES[category.tone];
  const id = `c-${category.id}`;
  let y = pad;
  let body = '';

  // Código da área (FE, BE…) em caixa neon, nome e selo "core"
  const box = 44;
  body +=
    `<rect x="${pad + 0.75}" y="${y + 0.75}" width="${box - 1.5}" height="${box - 1.5}" rx="8" fill="${rgba(tone.color, 0.1)}" stroke="${rgba(tone.color, 0.5)}" stroke-width="1.5" filter="url(#${id}-glow)"/>` +
    text(category.code, {
      x: pad + box / 2,
      y: y + box / 2 + 4,
      size: 12,
      font: 'vcr',
      color: tone.text,
      anchor: 'middle',
      tracking: 1,
    }).svg;
  body += text(category.name.en.toUpperCase(), {
    x: pad + box + 14,
    y: y + box / 2 + 7,
    size: 19,
    font: 'vcr',
    color: C['text-primary'],
    tracking: 1,
  }).svg;
  if (category.core) {
    const w = measure(coreLabel.toUpperCase(), 10.5, 'medium', 1.2) + 20;
    body += chip(coreLabel, CW - pad - w, y + box / 2 - 12, {
      color: C['neon-magenta'],
      fill: rgba(C['neon-magenta'], 0.08),
      stroke: rgba(C['neon-magenta'], 0.4),
      size: 10.5,
    }).svg;
  }
  y += box + 26;

  // Descrição
  for (const line of fonts.medium.wrap(category.description.en, 14, inner)) {
    body += text(line, { x: pad, y, size: 14, font: 'medium', color: C['text-secondary'] }).svg;
    y += 21;
  }
  y += 6;

  // Ferramentas
  const rows = chipRows([...category.items], pad, y, inner, {
    color: C['text-primary'],
    fill: rgba(C['scene-white'], 0.04),
    stroke: C['border-subtle'],
    size: 10.5,
    height: 26,
  });
  body += rows.svg;
  y += rows.height + pad;

  const H = Math.max(fixedHeight ?? 0, y);
  const card =
    `<defs>${glowFilter(`${id}-glow`, tone.color, 6, 0.35)}` +
    `<linearGradient id="${id}-top" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${tone.color}" stop-opacity="0"/><stop offset=".5" stop-color="${tone.color}"/><stop offset="1" stop-color="${tone.color}" stop-opacity="0"/></linearGradient>` +
    `<linearGradient id="${id}-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C['surface-raised']}"/><stop offset="1" stop-color="${C['surface-card']}"/></linearGradient></defs>` +
    `<rect x="1" y="1" width="${CW - 2}" height="${H - 2}" rx="16" fill="url(#${id}-bg)" stroke="${C['border-subtle']}" stroke-width="1.2"/>` +
    `<rect x="40" y="1" width="${CW - 80}" height="2" fill="url(#${id}-top)"/>`;
  return {
    height: H,
    svg: svg({
      width: CW,
      height: H,
      title: `${category.name.en}: ${category.items.join(', ')}`,
      body: card + body,
    }),
  };
}

/* ------------------------------------------------------------------ */
/* Rodapé: sol se pondo e grid, como o rodapé do site                  */
/* ------------------------------------------------------------------ */

export function footerScene(siteLabel: string) {
  const H = 230;
  const horizon = 160;
  const id = 'f';
  const label = text(siteLabel.toUpperCase(), {
    x: W / 2,
    y: 40,
    size: 15,
    font: 'vcr',
    color: C['neon-cyan'],
    anchor: 'middle',
    tracking: 4,
  });
  const body =
    `<defs>${sceneDefs(id, 'footer')}<clipPath id="${id}-clip"><rect width="${W}" height="${H}" rx="18"/></clipPath>${glowFilter(`${id}-txt`, C['neon-cyan'], 6, 0.6)}</defs>` +
    `<g clip-path="url(#${id}-clip)">` +
    sky(id, W, horizon) +
    haze(id, W / 2, horizon, 300, 120) +
    sunDisc(id, 'footer', { cx: W / 2, horizon, size: 196 }) +
    floor(id, 'footer', { width: W, horizon, height: H - horizon, fog: 22 }) +
    vhs(id, W, H, horizon) +
    `<g filter="url(#${id}-txt)">${label.svg}</g>` +
    `<path d="${sparkle(label.start - 22, 35, 6)}" fill="${C['neon-magenta']}"/><path d="${sparkle(label.start + label.width + 22, 35, 6)}" fill="${C['neon-magenta']}"/>` +
    '</g>' +
    `<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="18" fill="none" stroke="${rgba(C['scene-white'], 0.09)}"/>`;
  return svg({
    width: W,
    height: H,
    title: `Retrowave sunset. ${siteLabel}`,
    css: SCENE_CSS,
    body,
  });
}
