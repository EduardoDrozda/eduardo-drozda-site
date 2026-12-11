import type { Locale } from '@/lib/i18n';
import { buildGraph, serializeJsonLd, type JsonLdPage } from '@/lib/seo/jsonld';

/** Um único `<script type="application/ld+json">` com o `@graph` da página, renderizado no servidor. */
export function JsonLd({ lang, page }: { lang: Locale; page: JsonLdPage }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(buildGraph(lang, page)) }} />;
}
