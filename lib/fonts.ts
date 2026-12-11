import localFont from 'next/font/local';
import { Orbitron, Source_Code_Pro, Space_Grotesk } from 'next/font/google';

/** Números de destaque (métricas): Orbitron Black, como no Figma. */
export const orbitron = Orbitron({
  subsets: ['latin'],
  weight: ['900'],
  variable: '--font-orbitron',
  display: 'swap',
});

/**
 * Títulos e logo: VCR OSD Mono (Riciery Leal, dafont, "100% free"), servida pelo próprio site
 * (WOFF2 de 18 KB, pré-carregado). Peso único; cobre os acentos do português.
 */
export const vcr = localFont({
  src: '../assets/fonts/VCR_OSD_Mono.woff2',
  weight: '400',
  style: 'normal',
  variable: '--font-vcr',
  display: 'swap',
  fallback: ['ui-monospace', 'monospace'],
  adjustFontFallback: 'Arial',
});

export const spaceGrotesk = Space_Grotesk({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '700'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

export const sourceCodePro = Source_Code_Pro({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600'],
  variable: '--font-source-code-pro',
  display: 'swap',
});

export const fontVariables = [vcr.variable, orbitron.variable, spaceGrotesk.variable, sourceCodePro.variable].join(' ');
