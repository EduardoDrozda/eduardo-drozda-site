import { getProfile } from '@/content';
import { isLocale, locales } from '@/lib/i18n';
import { OG_SIZE, renderOgImage } from '@/lib/og/og-image';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const alt = 'Eduardo Drozda, Software Engineer';

export default async function Image({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const l = isLocale(lang) ? lang : 'pt-BR';
  const profile = getProfile(l);
  return renderOgImage({ kicker: profile.tagline.replaceAll('✦', '·'), title: profile.headline, subtitle: profile.availability });
}
