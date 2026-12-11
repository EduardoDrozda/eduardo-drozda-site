import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/routes';
import { AI_CRAWLERS } from '@/lib/seo/ai-crawlers';

/** Todos os robôs liberados — inclusive os de IA (busca e treinamento), por decisão do autor. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/' },
      { userAgent: [...AI_CRAWLERS], allow: '/' },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
