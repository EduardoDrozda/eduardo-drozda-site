/**
 * Cena retrowave do rodapé em SVG puro, com a mesma geometria do site (`lib/scene.ts`): céu,
 * sol listrado, piso e grid. As animações são as do site (só transform/opacity), em CSS dentro
 * do próprio SVG.
 */
import { grid, sun, type SceneVariant } from '@/lib/scene';
import { tokens } from '@/tokens/tokens.generated';
import { C, n } from './svg';

const ms = (token: keyof typeof tokens.motion) => tokens.motion[token];

export const SCENE_CSS = [
  `.st{transform-box:fill-box;transform-origin:top;animation:st ${ms('duration-sun-stripes')} linear infinite}`,
  '@keyframes st{to{transform:translateY(var(--dy)) scaleY(var(--sy))}}',
  `.sg{animation:sg ${ms('duration-sun-glow')} ease-in-out infinite alternate}`,
  '@keyframes sg{from{opacity:.75}to{opacity:1}}',
  `.gl{animation:gl ${ms('duration-grid-cycle')} linear infinite}`,
  '@keyframes gl{to{transform:translateY(var(--dy))}}',
].join('');

/** Definições da cena (degradês e filtros). `id` evita colisão de ids no SVG. */
export function sceneDefs(id: string, variant: SceneVariant) {
  const s = sun(variant);
  const stops = s.stops
    .map(
      ([offset, token]) => `<stop offset="${offset}" stop-color="${C[token as keyof typeof C]}"/>`,
    )
    .join('');
  return (
    `<linearGradient id="${id}-sun" x1="0" y1="0" x2="0" y2="1">${stops}</linearGradient>` +
    `<radialGradient id="${id}-haze"><stop offset="0" stop-color="${C['sun-pink']}" stop-opacity=".42"/><stop offset=".45" stop-color="${C['neon-purple']}" stop-opacity=".16"/><stop offset="1" stop-color="${C['neon-purple']}" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="${id}-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C['scene-floor-top']}"/><stop offset=".3" stop-color="${C['scene-floor-mid']}"/><stop offset="1" stop-color="${C['scene-floor-bottom']}"/></linearGradient>` +
    `<linearGradient id="${id}-fog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C['scene-haze']}"/><stop offset=".45" stop-color="${C['scene-haze-soft']}" stop-opacity=".6"/><stop offset="1" stop-color="${C['scene-haze-soft']}" stop-opacity="0"/></linearGradient>` +
    `<linearGradient id="${id}-horizon" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C['neon-magenta']}" stop-opacity="0"/><stop offset=".22" stop-color="${C['neon-magenta']}"/><stop offset=".5" stop-color="${C['scene-horizon-light']}"/><stop offset=".78" stop-color="${C['neon-magenta']}"/><stop offset="1" stop-color="${C['neon-magenta']}" stop-opacity="0"/></linearGradient>` +
    `<filter color-interpolation-filters="sRGB" id="${id}-sunblur" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="22"/></filter>` +
    `<filter color-interpolation-filters="sRGB" id="${id}-cyan" x="-20%" y="-200%" width="140%" height="500%"><feDropShadow dx="0" dy="0" stdDeviation="2.5" flood-color="${C['neon-cyan']}"/></filter>` +
    `<filter color-interpolation-filters="sRGB" id="${id}-magenta" x="-20%" y="-300%" width="140%" height="700%"><feDropShadow dx="0" dy="0" stdDeviation="3" flood-color="${C['neon-magenta']}"/></filter>`
  );
}

/** Sol listrado (listras animadas) com halo, posicionado pelo centro e pela linha do horizonte. */
export function sunDisc(
  id: string,
  variant: SceneVariant,
  o: { cx: number; horizon: number; size: number },
) {
  const s = sun(variant);
  const k = o.size / s.size;
  const visible = s.visible * k;
  const top = o.horizon - visible;
  const left = o.cx - o.size / 2;
  const stripes = s.stripes
    .map(
      (st) =>
        `<rect class="st" x="-10" y="${st.y}" width="${s.size + 20}" height="${st.h}" fill="#000" style="--dy:${st.dy}px;--sy:${st.sy}"/>`,
    )
    .join('');
  return (
    `<circle class="sg" cx="${n(o.cx)}" cy="${n(top + o.size / 2)}" r="${n(o.size * 0.56)}" fill="${C['sun-pink']}" opacity=".55" filter="url(#${id}-sunblur)"/>` +
    `<g transform="translate(${n(left)} ${n(top)}) scale(${n(k)})">` +
    `<mask id="${id}-stripes" maskUnits="userSpaceOnUse" x="0" y="0" width="${s.size}" height="${s.size}"><rect width="${s.size}" height="${s.size}" fill="#fff"/>${stripes}</mask>` +
    `<circle cx="${s.size / 2}" cy="${s.size / 2}" r="${s.size / 2}" fill="url(#${id}-sun)" mask="url(#${id}-stripes)"/></g>`
  );
}

/** Halo atrás do sol. */
export const haze = (id: string, cx: number, horizon: number, rx: number, ry: number) =>
  `<ellipse cx="${n(cx)}" cy="${n(horizon)}" rx="${n(rx)}" ry="${n(ry)}" fill="url(#${id}-haze)"/>`;

/** Piso com grid em perspectiva (linhas horizontais andando) e névoa no horizonte. */
export function floor(
  id: string,
  variant: SceneVariant,
  o: { width: number; horizon: number; height: number; fog: number },
) {
  const g = grid(variant);
  const sx = o.width / g.width;
  const sy = o.height / g.height;
  const lines = g.horizontal
    .map(
      (l) =>
        `<path class="gl" vector-effect="non-scaling-stroke" d="M${-g.width} ${l.y}H${g.width * 2}" style="--dy:${l.dy}px"/>`,
    )
    .join('');
  return (
    `<rect y="${o.horizon}" width="${o.width}" height="${o.height}" fill="url(#${id}-floor)"/>` +
    `<g transform="translate(0 ${o.horizon}) scale(${n(sx)} ${n(sy)})" fill="none" stroke="${C['neon-cyan']}">` +
    `<path d="${g.vertical}" stroke-width="1.2" opacity=".8" vector-effect="non-scaling-stroke" filter="url(#${id}-cyan)"/>` +
    `<g stroke-width="1.4" opacity=".9" filter="url(#${id}-cyan)">${lines}</g>` +
    '</g>' +
    `<rect y="${o.horizon}" width="${o.width}" height="${o.fog}" fill="url(#${id}-fog)"/>` +
    `<rect y="${o.horizon - 1}" width="${o.width}" height="2" fill="url(#${id}-horizon)" filter="url(#${id}-magenta)"/>`
  );
}

/** Céu do rodapé do site (degradê do void até a névoa roxa do horizonte). */
export function sky(id: string, width: number, height: number) {
  const stops = [
    [0, C['bg-void']],
    [0.55, C['scene-mountain-fill']],
    [1, C['scene-haze']],
  ];
  return (
    `<linearGradient id="${id}-sky" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>` +
    `<rect width="${width}" height="${height}" fill="url(#${id}-sky)"/>`
  );
}

/** Vinheta e scanlines VHS (só no céu). */
export function vhs(id: string, width: number, height: number, skyHeight: number) {
  return (
    `<pattern id="${id}-scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#000"/></pattern>` +
    `<rect width="${width}" height="${skyHeight - 20}" fill="url(#${id}-scan)" opacity=".22"/>` +
    `<radialGradient id="${id}-vig" cx=".5" cy=".5" r=".75"><stop offset=".62" stop-color="#000" stop-opacity=".1"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></radialGradient>` +
    `<rect width="${width}" height="${height}" fill="url(#${id}-vig)"/>`
  );
}
