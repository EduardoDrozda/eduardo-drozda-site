import { getProfile, getUi } from '@/content';
import { isLocale, locales } from '@/lib/i18n';
import { OG_SIZE, renderOgImage } from '@/lib/og/og-image';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const alt = 'Eduardo Drozda, CV';

export default async function Image({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const l = isLocale(lang) ? lang : 'pt-BR';
  const profile = getProfile(l);
  return renderOgImage({ kicker: getUi(l).cv.title, title: profile.headline, subtitle: `${profile.location.label} · ${profile.email}` });
}
