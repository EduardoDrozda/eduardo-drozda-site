/**
 * Cabeçalho do perfil: o GIF pixel art do quarto (arte de terceiros, assinatura "PJ" mantida no
 * canto) escurecido, com o nome em cromado, a tagline e a pílula de disponibilidade por cima.
 * O GitHub não permite sobrepor texto a imagens no README, então o texto é gravado em cada quadro.
 */
import path from 'node:path';
import sharp from 'sharp';
import { profile } from '@/content/profile';
import { localize } from '@/content/types';
import { C, fonts, measure, n, rgba, sparkle, text } from './svg';

export const HEADER_SOURCE = path.join(import.meta.dirname, 'source/developer-room.gif');

/** Camada (SVG do tamanho de um quadro) com o escurecimento e os textos. */
function overlay(width: number, height: number) {
  const p = localize(profile, 'en');
  const cx = width / 2;
  const k = width / 1920;

  // Pílula "Open to new projects"
  const pillSize = 24 * k;
  const pillTrack = 5 * k;
  const pillText = p.availability.toUpperCase();
  const pillW = measure(pillText, pillSize, 'medium', pillTrack) + 104 * k;
  const pillH = 60 * k;
  const pillY = 318 * k;
  const pillX = cx - pillW / 2;
  const pill =
    `<rect x="${n(pillX)}" y="${n(pillY)}" width="${n(pillW)}" height="${n(pillH)}" rx="${n(pillH / 2)}" fill="${rgba(C['bg-void'], 0.75)}" stroke="${rgba(C['neon-cyan'], 0.55)}" stroke-width="${n(2 * k)}"/>` +
    `<circle cx="${n(pillX + 38 * k)}" cy="${n(pillY + pillH / 2)}" r="${n(8 * k)}" fill="${C['neon-cyan']}"/>` +
    text(pillText, {
      x: pillX + 64 * k,
      y: pillY + pillH / 2 + pillSize * 0.36,
      size: pillSize,
      font: 'medium',
      color: C['neon-cyan'],
      tracking: pillTrack,
    }).svg;

  // Tagline com ✦ magenta
  const tagSize = 30 * k;
  const tagTrack = 9 * k;
  const gap = 74 * k;
  const parts = p.tagline.split('✦').map((s) => s.trim().toUpperCase());
  const widths = parts.map((s) => measure(s, tagSize, 'medium', tagTrack));
  let x = cx - (widths.reduce((a, b) => a + b, 0) + gap * (parts.length - 1)) / 2;
  const tagY = 486 * k;
  let tagline = '';
  parts.forEach((part, i) => {
    tagline += text(part, {
      x,
      y: tagY,
      size: tagSize,
      font: 'medium',
      color: C['text-primary'],
      tracking: tagTrack,
    }).svg;
    x += widths[i]!;
    if (i < parts.length - 1) {
      tagline += `<path d="${sparkle(x + gap / 2, tagY - tagSize * 0.36, 13 * k)}" fill="${C['neon-magenta']}"/>`;
      x += gap;
    }
  });

  // Nome em cromado (degradê, scanlines e separação RGB do hero do site)
  const nameSize = 156 * k;
  const baseline = 668 * k;
  const name = fonts.vcr.text(p.name.toUpperCase(), {
    x: cx,
    y: baseline,
    size: nameSize,
    tracking: 4 * k,
    anchor: 'middle',
  });
  const top = baseline - (nameSize * fonts.vcr.capHeight) / fonts.vcr.unitsPerEm;
  const split = 6 * k;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
<defs>
<radialGradient id="shade" cx=".5" cy=".47" r=".62"><stop offset="0" stop-color="#000" stop-opacity=".42"/><stop offset=".55" stop-color="#000" stop-opacity=".28"/><stop offset="1" stop-color="#000" stop-opacity=".1"/></radialGradient>
<linearGradient id="chrome" gradientUnits="userSpaceOnUse" x1="0" y1="${n(top)}" x2="0" y2="${n(baseline)}"><stop offset=".2" stop-color="${C['scene-white']}"/><stop offset=".555" stop-color="${C['scene-chrome-light']}"/><stop offset=".555" stop-color="${C['scene-chrome-pink']}"/><stop offset=".82" stop-color="${C['neon-magenta']}"/></linearGradient>
<pattern id="lines" width="${n(8 * k)}" height="${n(8 * k)}" patternUnits="userSpaceOnUse"><rect y="${n(6 * k)}" width="${n(8 * k)}" height="${n(2 * k)}" fill="${C['bg-void']}" fill-opacity=".25"/></pattern>
<filter id="glow" x="-10%" y="-40%" width="120%" height="180%"><feGaussianBlur stdDeviation="${n(22 * k)}"/></filter>
</defs>
<rect width="${width}" height="${height}" fill="${C['bg-void']}" fill-opacity=".5"/>
<rect width="${width}" height="${height}" fill="url(#shade)"/>
${pill}
${tagline}
<path d="${name.d}" fill="${C['neon-magenta']}" opacity=".5" filter="url(#glow)"/>
<path d="${name.d}" fill="${C['neon-cyan']}" opacity=".6" transform="translate(${n(-split)} 0)"/>
<path d="${name.d}" fill="${C['neon-magenta']}" opacity=".6" transform="translate(${n(split)} 0)"/>
<path d="${name.d}" fill="url(#chrome)"/>
<path d="${name.d}" fill="url(#lines)"/>
</svg>`;
}

/** Gera o GIF escurecido com os textos em todos os quadros, mantendo tempo e loop do original. */
export async function headerGif(out: string) {
  const source = sharp(HEADER_SOURCE, { animated: true });
  const meta = await source.metadata();
  const width = meta.width;
  const frame = meta.pageHeight ?? meta.height;
  const layer = await sharp(Buffer.from(overlay(width, frame)))
    .png()
    .toBuffer();
  const info = await source
    // A camada tem o tamanho de um quadro e se repete em cada um deles.
    .composite([{ input: layer, tile: true, gravity: 'northwest' }])
    .gif({ loop: meta.loop ?? 0, delay: meta.delay, colours: 256, dither: 0, effort: 10 })
    .toFile(out);
  return { frames: meta.pages ?? 1, bytes: info.size };
}
