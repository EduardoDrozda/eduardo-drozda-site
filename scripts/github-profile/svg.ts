/** Utilitários de SVG para as imagens do README (cores dos tokens, ícones, fontes em path). */
import path from 'node:path';
import { tokens } from '@/tokens/tokens.generated';
import { Font } from './font';

export const C = tokens.color;

const fontsDir = path.join(process.cwd(), 'assets/fonts');
export const fonts = {
  vcr: new Font(path.join(fontsDir, 'VCR_OSD_Mono.ttf')),
  medium: new Font(path.join(fontsDir, 'SpaceGrotesk-Medium.ttf')),
  bold: new Font(path.join(fontsDir, 'SpaceGrotesk-Bold.ttf')),
};

export const n = (v: number) => {
  const r = Math.round(v * 100) / 100;
  return Object.is(r, -0) ? 0 : r;
};

const rgb = (hex: string) => {
  const v = parseInt(hex.slice(1, 7), 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255] as const;
};

export const rgba = (hex: string, alpha: number) => `rgba(${rgb(hex).join(',')},${alpha})`;

/** Equivalente a `color-mix(in srgb, a p%, b)`. */
export const mix = (a: string, p: number, b: string) => {
  const [x, y] = [rgb(a), rgb(b)];
  return `#${x
    .map((c, i) =>
      Math.round(c * p + y[i]! * (1 - p))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;
};

export const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Sem animação para quem pede movimento reduzido. */
const REDUCED = '@media (prefers-reduced-motion: reduce){*{animation:none!important}}';

export function svg(o: {
  width: number;
  height: number;
  title: string;
  css?: string;
  body: string;
}) {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${o.width}" height="${o.height}" viewBox="0 0 ${o.width} ${o.height}" role="img" aria-label="${esc(o.title)}">` +
    `<title>${esc(o.title)}</title>` +
    (o.css ? `<style>${o.css}${REDUCED}</style>` : '') +
    o.body +
    '</svg>\n'
  );
}

/** Brilho neon (drop-shadow da cor). */
export const glowFilter = (id: string, color: string, blur: number, opacity = 1) =>
  `<filter color-interpolation-filters="sRGB" id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="0" dy="0" stdDeviation="${blur}" flood-color="${color}" flood-opacity="${opacity}"/></filter>`;

/** ✦ (não existe nas fontes do site): estrela de 4 pontas côncava. */
export const sparkle = (cx: number, cy: number, r: number) =>
  `M${n(cx)} ${n(cy - r)}Q${n(cx)} ${n(cy)} ${n(cx + r)} ${n(cy)}Q${n(cx)} ${n(cy)} ${n(cx)} ${n(cy + r)}Q${n(cx)} ${n(cy)} ${n(cx - r)} ${n(cy)}Q${n(cx)} ${n(cy)} ${n(cx)} ${n(cy - r)}Z`;

/** Ícones do lucide (caixa 24×24) desenhados em traço, posicionados pelo canto superior esquerdo. */
const ICONS = {
  right: 'M5 12h14M12 5l7 7-7 7',
  down: 'M12 5v14M19 12l-7 7-7-7',
  upRight: 'M7 7h10v10M7 17 17 7',
} as const;

export const icon = (
  name: keyof typeof ICONS,
  x: number,
  y: number,
  size: number,
  color: string,
  width = 2,
  extra = '',
) =>
  `<path d="${ICONS[name]}" transform="translate(${n(x)} ${n(y)}) scale(${n(size / 24)})" fill="none" stroke="${color}" stroke-width="${n((width * 24) / size)}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;

type FontName = keyof typeof fonts;

/** Texto como path, com cor e alinhamento. */
export function text(
  value: string,
  o: {
    x: number;
    y: number;
    size: number;
    font: FontName;
    color: string;
    tracking?: number;
    anchor?: 'start' | 'middle' | 'end';
    attrs?: string;
  },
) {
  const t = fonts[o.font].text(value, o);
  return {
    svg: `<path d="${t.d}" fill="${o.color}"${o.attrs ? ` ${o.attrs}` : ''}/>`,
    width: t.width,
    start: t.start,
    d: t.d,
  };
}

export const measure = (value: string, size: number, font: FontName, tracking = 0) =>
  fonts[font].measure(value, size, tracking);

/** Chip arredondado com texto (badges dos projetos, stack). */
export function chip(
  label: string,
  x: number,
  y: number,
  o: { color: string; fill: string; stroke?: string; size?: number; height?: number },
) {
  const size = o.size ?? 11;
  const h = o.height ?? 24;
  const pad = 10;
  const t = text(label.toUpperCase(), {
    x: x + pad,
    y: y + h / 2 + size * 0.36,
    size,
    font: 'medium',
    color: o.color,
    tracking: 1.2,
  });
  const w = t.width + pad * 2;
  return {
    width: w,
    svg: `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${h}" rx="6" fill="${o.fill}"${o.stroke ? ` stroke="${o.stroke}" stroke-width="1"` : ''}/>${t.svg}`,
  };
}

/** Linha de chips com quebra automática; retorna o SVG e a altura ocupada. */
export function chipRows(
  labels: string[],
  x: number,
  y: number,
  maxWidth: number,
  style: Parameters<typeof chip>[3],
  gap = 8,
) {
  let cx = x;
  let cy = y;
  let out = '';
  const h = style.height ?? 24;
  for (const label of labels) {
    const probe = chip(label, 0, 0, style);
    if (cx > x && cx + probe.width > x + maxWidth) {
      cx = x;
      cy += h + gap;
    }
    out += chip(label, cx, cy, style).svg;
    cx += probe.width + gap;
  }
  return { svg: out, height: cy + h - y };
}
