import { getProject, getUi, projectSlugs } from '@/content';
import { isLocale, locales } from '@/lib/i18n';
import { OG_SIZE, renderOgImage } from '@/lib/og/og-image';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((lang) => projectSlugs().map((slug) => ({ lang, slug })));
}

export const alt = 'Projeto de Eduardo Drozda';

export default async function Image({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  const l = isLocale(lang) ? lang : 'pt-BR';
  const project = getProject(l, slug);
  return renderOgImage({
    kicker: getUi(l).nav.projects,
    title: project?.title ?? 'Eduardo Drozda',
    subtitle: project?.tagline ?? '',
  });
}
