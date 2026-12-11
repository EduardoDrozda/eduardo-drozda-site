import type { Metadata } from 'next';
import { getProfile } from '@/content';
import { getSeo, type SeoPage } from '@/content/seo';
import { defaultLocale, type Locale } from '@/lib/i18n';
import { alternates, SITE_URL } from '@/lib/routes';

const OG_LOCALE: Record<Locale, string> = { 'pt-BR': 'pt_BR', en: 'en_US' };

/**
 * Versão da arte de compartilhamento: WhatsApp e redes guardam a imagem em cache pelo endereço.
 * Mude quando o visual da imagem mudar, para forçar o download da nova.
 */
export const OG_IMAGE_VERSION = '2';

/** Fábrica única de metadados: canonical no host www, hreflang recíproco, Open Graph e Twitter. */
export function buildMetadata(lang: Locale, ref: SeoPage): Metadata {
  const { title, description } = getSeo(lang, ref);
  const urls = alternates(ref);
  const profile = getProfile(lang);
  const other: Locale = lang === 'en' ? 'pt-BR' : 'en';
  // URL pública da imagem gerada (o proxy mapeia para a rota interna [lang]); evita redirects no og:image.
  const image = {
    url: `${urls[lang] === '/' ? '' : urls[lang]}/opengraph-image?v=${OG_IMAGE_VERSION}`,
    width: 1200,
    height: 630,
    alt: title,
  };
  const verification: Metadata['verification'] = {};
  if (process.env.GOOGLE_SITE_VERIFICATION) verification.google = process.env.GOOGLE_SITE_VERIFICATION;
  if (process.env.BING_SITE_VERIFICATION) verification.other = { 'msvalidate.01': process.env.BING_SITE_VERIFICATION };

  return {
    metadataBase: new URL(SITE_URL),
    title: { absolute: title },
    description,
    applicationName: profile.name,
    authors: [{ name: profile.name, url: SITE_URL }],
    creator: profile.name,
    manifest: '/manifest.webmanifest',
    icons: {
      icon: [
        { url: '/favicon.ico', sizes: '32x32' },
        { url: '/icons/favicon-32.png', sizes: '32x32', type: 'image/png' },
        { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      ],
      apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
    },
    alternates: {
      canonical: urls[lang],
      languages: { 'pt-BR': urls['pt-BR'], en: urls.en, 'x-default': urls[defaultLocale] },
    },
    openGraph: {
      type: ref.page === 'home' || ref.page === 'cv' ? 'profile' : 'article',
      url: urls[lang],
      siteName: profile.name,
      title,
      description,
      locale: OG_LOCALE[lang],
      alternateLocale: [OG_LOCALE[other]],
      images: [image],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image.url] },
    robots: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
    ...(Object.keys(verification).length ? { verification } : {}),
  };
}
