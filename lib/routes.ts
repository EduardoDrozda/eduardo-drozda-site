import { defaultLocale, type Locale } from './i18n';

export const SITE_URL = 'https://www.eduardodrozda.com';

/** Segmento localizado das páginas de projeto. Internamente a rota é sempre `projetos`. */
const PROJECTS_SEGMENT: Record<Locale, string> = { 'pt-BR': 'projetos', en: 'projects' };
const INTERNAL_PROJECTS_SEGMENT = 'projetos';

const prefix = (lang: Locale) => (lang === 'en' ? '/en' : '');

/** Único construtor de URLs públicas do site. */
export const routes = {
  home: (lang: Locale, hash?: string) => `${prefix(lang) || '/'}${hash ? `#${hash}` : ''}`,
  cv: (lang: Locale) => `${prefix(lang)}/cv`,
  project: (lang: Locale, slug: string) => `${prefix(lang)}/${PROJECTS_SEGMENT[lang]}/${slug}`,
};

export type PageRef = { page: 'home' } | { page: 'cv' } | { page: 'project'; slug: string };

/** URL pública da mesma página em cada idioma (para troca de idioma e hreflang). */
export function alternates(ref: PageRef): Record<Locale, string> {
  const build = (lang: Locale) => {
    if (ref.page === 'cv') return routes.cv(lang);
    if (ref.page === 'project') return routes.project(lang, ref.slug);
    return routes.home(lang);
  };
  return { 'pt-BR': build('pt-BR'), en: build('en') };
}

export function absoluteUrl(path: string): string {
  return new URL(path, SITE_URL).toString();
}

export type ProxyDecision =
  | { type: 'redirect'; to: string }
  | { type: 'rewrite'; to: string }
  | { type: 'next' };

/**
 * Decide o que o proxy faz com um caminho público:
 * - pt-BR fica sem prefixo e é reescrito internamente para `/pt-BR/...`;
 * - `/pt-BR/...` explícito redireciona (308) para a versão sem prefixo;
 * - `/en/projects/<slug>` é reescrito para o segmento interno `projetos`;
 * - `/en/projetos/<slug>` redireciona (308) para `/en/projects/<slug>`.
 */
export function resolvePublicPath(pathname: string): ProxyDecision {
  if (pathname === `/${defaultLocale}` || pathname.startsWith(`/${defaultLocale}/`)) {
    return { type: 'redirect', to: pathname.slice(defaultLocale.length + 1) || '/' };
  }

  if (pathname === '/en' || pathname.startsWith('/en/')) {
    const segments = pathname.split('/').filter(Boolean).slice(1);
    if (segments[0] === INTERNAL_PROJECTS_SEGMENT && segments.length > 1) {
      return { type: 'redirect', to: `/en/${PROJECTS_SEGMENT.en}/${segments.slice(1).join('/')}` };
    }
    if (segments[0] === PROJECTS_SEGMENT.en) {
      return { type: 'rewrite', to: `/en/${INTERNAL_PROJECTS_SEGMENT}/${segments.slice(1).join('/')}` };
    }
    return { type: 'next' };
  }

  return { type: 'rewrite', to: `/${defaultLocale}${pathname === '/' ? '' : pathname}` };
}
