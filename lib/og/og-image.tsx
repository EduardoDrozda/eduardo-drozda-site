import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import { grid, mountainPaths, sun } from '@/lib/scene';
import { tokens } from '@/tokens/tokens.generated';

export const OG_SIZE = { width: 1200, height: 630 };
const c = tokens.color;

async function font(file: string) {
  return readFile(path.join(process.cwd(), 'assets/fonts', file));
}

const svg = (markup: string) => `data:image/svg+xml;base64,${Buffer.from(markup).toString('base64')}`;

function sunSvg() {
  const s = sun('footer');
  const stops = s.stops
    .map(([offset, token]) => `<stop offset="${offset}" stop-color="${c[token as keyof typeof c]}"/>`)
    .join('');
  const stripes = s.stripes.map((st) => `<rect x="-10" y="${st.y}" width="${s.size + 20}" height="${st.h}" fill="black"/>`).join('');
  return svg(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${s.size}" height="${s.size}" viewBox="0 0 ${s.size} ${s.size}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">${stops}</linearGradient><mask id="m"><rect width="${s.size}" height="${s.size}" fill="white"/>${stripes}</mask></defs><circle cx="${s.size / 2}" cy="${s.size / 2}" r="${s.size / 2}" fill="url(#g)" mask="url(#m)"/></svg>`,
  );
}

function gridSvg(width: number, height: number) {
  const g = grid('hero');
  const sx = width / g.width;
  const sy = height / g.height;
  const lines = g.horizontal.map((l) => `M0 ${l.y}H${g.width}`).join('');
  return svg(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${g.width} ${g.height}" preserveAspectRatio="none"><g transform="scale(1 1)"><path d="${g.vertical}${lines}" fill="none" stroke="${c['neon-cyan']}" stroke-width="${1.4 / Math.min(sx, sy)}" opacity="0.85"/></g></svg>`,
  );
}

/**
 * Montanhas wireframe do hero (mesma geometria e cores do site), recortadas em torno do ponto de fuga.
 * `scale` é o tamanho do desenho em relação ao frame do hero; os traços mantêm a espessura que têm no site.
 */
function mountainsSvg(width: number, scale: number) {
  const m = mountainPaths('hero');
  const height = Math.ceil(m.height * scale);
  const viewWidth = width / scale;
  const minX = m.minX + m.width / 2 - viewWidth / 2;
  const fill = m.fill.map((d) => `<path d="${d}" fill="url(#f)"/>`).join('');
  const wire = `fill="none" stroke-linecap="round"`;
  return {
    height,
    src: svg(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${minX} 0 ${viewWidth} ${m.height}" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c['scene-mountain-top']}"/><stop offset="1" stop-color="${c['scene-mountain-bottom']}"/></linearGradient><filter id="glow" x="-5%" y="-20%" width="110%" height="140%"><feDropShadow dx="0" dy="0" stdDeviation="${1.5 / scale}" flood-color="${c['neon-magenta']}"/></filter></defs>${fill}<path d="${m.dim}" ${wire} stroke="${c['neon-purple']}" stroke-width="${1 / scale}" opacity="0.75"/><path d="${m.bright}" ${wire} stroke="${c['neon-magenta']}" stroke-width="${1.6 / scale}" filter="url(#glow)"/></svg>`,
    ),
  };
}

export interface OgContent {
  kicker: string;
  title: string;
  subtitle?: string;
}

/** Imagem de compartilhamento no tema Retrowave v2 (nome em cromado, sol listrado, montanhas, grid). */
export async function renderOgImage({ kicker, title, subtitle }: OgContent) {
  const [vcr, groteskMedium, groteskBold] = await Promise.all([
    font('VCR_OSD_Mono.ttf'),
    font('SpaceGrotesk-Medium.ttf'),
    font('SpaceGrotesk-Bold.ttf'),
  ]);
  const floor = 150;
  const horizon = OG_SIZE.height - floor;
  const sunSize = sun('footer').size;
  // Como no hero do site: sol centralizado no ponto de fuga do grid, se pondo atrás do horizonte.
  const sunVisible = Math.round(sunSize * 0.5);
  const sunLeft = (OG_SIZE.width - sunSize) / 2;
  const sunTop = horizon - sunVisible;
  const glow = sunSize * 2.1;
  // Montanhas na mesma proporção que têm em relação ao sol no hero do site.
  const mountains = mountainsSvg(OG_SIZE.width, sunSize / sun('hero').size);

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          position: 'relative',
          backgroundImage: `linear-gradient(to bottom, ${c['scene-sky-top']} 0%, ${c['scene-sky-mid']} 45%, ${c['scene-sky-low']} 80%, ${c['scene-sky-horizon']} 100%)`,
          fontFamily: 'Space Grotesk',
        }}
      >
        {/* halo do sol */}
        <div
          style={{
            position: 'absolute',
            left: sunLeft + sunSize / 2 - glow / 2,
            top: sunTop + sunSize / 2 - glow / 2,
            width: glow,
            height: glow,
            display: 'flex',
            backgroundImage: `radial-gradient(circle, ${c['sun-pink']}80 0%, ${c['neon-magenta']}33 35%, ${c['neon-magenta']}00 65%)`,
          }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={sunSvg()} width={sunSize} height={sunSize} alt="" style={{ position: 'absolute', left: sunLeft, top: sunTop }} />
        {/* montanhas na frente das bordas do sol, com a base no horizonte */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={mountains.src} width={OG_SIZE.width} height={mountains.height} alt="" style={{ position: 'absolute', left: 0, top: horizon - mountains.height }} />
        {/* névoa neon sobre o horizonte */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: horizon - 70,
            height: 70,
            display: 'flex',
            backgroundImage: `linear-gradient(to top, ${c['neon-magenta']}55, ${c['neon-magenta']}00)`,
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: floor,
            display: 'flex',
            backgroundImage: `linear-gradient(to bottom, ${c['scene-floor-top']}, ${c['scene-floor-bottom']})`,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={gridSvg(OG_SIZE.width, floor)} width={OG_SIZE.width} height={floor} alt="" />
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: horizon - 1, height: 3, display: 'flex', backgroundColor: c['neon-magenta'] }} />

        {/* Texto centralizado no topo, acima do sol (como no hero). */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            padding: '44px 80px 0',
            gap: 14,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 36, height: 3, backgroundColor: c['neon-magenta'], display: 'flex' }} />
            <div style={{ fontSize: 22, fontWeight: 500, letterSpacing: 4, color: c['neon-cyan'], textTransform: 'uppercase' }}>{kicker}</div>
            <div style={{ width: 36, height: 3, backgroundColor: c['neon-magenta'], display: 'flex' }} />
          </div>
          <div
            style={{
              fontFamily: 'VCR OSD Mono',
              fontSize: 72,
              fontWeight: 400,
              letterSpacing: 2,
              lineHeight: 1.05,
              textTransform: 'uppercase',
              backgroundImage: `linear-gradient(to bottom, ${c['scene-white']} 25%, ${c['scene-chrome-light']} 55%, ${c['scene-chrome-pink']} 55%, ${c['neon-magenta']} 85%)`,
              backgroundClip: 'text',
              color: 'transparent',
            }}
          >
            Eduardo Drozda
          </div>
          {/* Título "cargo | stack" em duas linhas (sem palavra órfã); a stack em ciano. */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', fontSize: 38, fontWeight: 700, lineHeight: 1.15, maxWidth: 980 }}>
            {title.split(' | ').map((part, i) => (
              <div key={part} style={{ display: 'flex', color: i === 0 ? c['text-primary'] : c['neon-cyan'] }}>
                {part}
              </div>
            ))}
          </div>
          {subtitle ? (
            <div style={{ fontSize: 24, fontWeight: 500, color: c['text-secondary'], lineHeight: 1.35, maxWidth: 860 }}>{subtitle}</div>
          ) : null}
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: 'VCR OSD Mono', data: vcr, weight: 400, style: 'normal' },
        { name: 'Space Grotesk', data: groteskMedium, weight: 500, style: 'normal' },
        { name: 'Space Grotesk', data: groteskBold, weight: 700, style: 'normal' },
      ],
    },
  );
}
