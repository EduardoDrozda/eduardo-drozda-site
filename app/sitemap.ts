import type { MetadataRoute } from 'next';
import { contentMeta, projectSlugs } from '@/content';
import { locales } from '@/lib/i18n';
import { absoluteUrl, alternates, type PageRef } from '@/lib/routes';

/** Todas as URLs indexáveis nos dois idiomas, com alternates hreflang e data do conteúdo. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages: Array<{ ref: PageRef; priority: number }> = [
    { ref: { page: 'home' }, priority: 1 },
    { ref: { page: 'cv' }, priority: 0.8 },
    ...projectSlugs().map((slug) => ({ ref: { page: 'project', slug } as PageRef, priority: 0.7 })),
  ];
  const lastModified = new Date(`${contentMeta.updatedAt}T00:00:00Z`);

  return pages.flatMap(({ ref, priority }) => {
    const urls = alternates(ref);
    const languages = {
      'pt-BR': absoluteUrl(urls['pt-BR']),
      en: absoluteUrl(urls.en),
      'x-default': absoluteUrl(urls['pt-BR']),
    };
    return locales.map((lang) => ({
      url: absoluteUrl(urls[lang]),
      lastModified,
      changeFrequency: 'monthly' as const,
      priority,
      alternates: { languages },
    }));
  });
}
