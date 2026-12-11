import type { MetadataRoute } from 'next';
import { getProfile } from '@/content';
import { getSeo } from '@/content/seo';
import { tokens } from '@/tokens/tokens.generated';

/** Web App Manifest: nome, cores do tema v2 e ícones gerados por `scripts/generate-icons.mjs`. */
export default function manifest(): MetadataRoute.Manifest {
  const profile = getProfile('pt-BR');
  return {
    name: `${profile.name} | Portfólio`,
    short_name: profile.name,
    description: getSeo('pt-BR', { page: 'home' }).description,
    lang: 'pt-BR',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: tokens.color['bg-void'],
    theme_color: tokens.color['bg-void'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
