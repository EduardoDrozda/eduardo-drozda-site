import { getSeo } from '@/content/seo';
import { projectSlugs } from '@/content';
import { locales } from '@/lib/i18n';
import { buildMetadata } from './metadata';

describe('buildMetadata', () => {
  it('home pt-BR: canonical, hreflang recíproco e x-default', () => {
    const m = buildMetadata('pt-BR', { page: 'home' });
    expect(m.metadataBase?.toString()).toBe('https://www.eduardodrozda.com/');
    expect(m.alternates).toEqual({
      canonical: '/',
      languages: { 'pt-BR': '/', en: '/en', 'x-default': '/' },
    });
    expect(m.openGraph).toMatchObject({ locale: 'pt_BR', alternateLocale: ['en_US'], url: '/' });
    expect(m.twitter).toMatchObject({ card: 'summary_large_image', images: ['/opengraph-image?v=2'] });
  });

  it('imagens de compartilhamento usam a URL pública da página', () => {
    expect(buildMetadata('en', { page: 'project', slug: 'intraact' }).openGraph?.images).toEqual([
      expect.objectContaining({ url: '/en/projects/intraact/opengraph-image?v=2', width: 1200, height: 630 }),
    ]);
    expect(buildMetadata('pt-BR', { page: 'cv' }).openGraph?.images).toEqual([
      expect.objectContaining({ url: '/cv/opengraph-image?v=2' }),
    ]);
  });

  it('cv em inglês aponta para /en/cv', () => {
    const m = buildMetadata('en', { page: 'cv' });
    expect(m.alternates?.canonical).toBe('/en/cv');
    expect(m.alternates?.languages).toMatchObject({ 'pt-BR': '/cv', en: '/en/cv', 'x-default': '/cv' });
  });

  it('projeto usa o segmento localizado', () => {
    const m = buildMetadata('pt-BR', { page: 'project', slug: 'intraact' });
    expect(m.alternates?.languages).toMatchObject({ 'pt-BR': '/projetos/intraact', en: '/en/projects/intraact' });
  });

  it('inclui verificação só quando configurada', () => {
    expect(buildMetadata('pt-BR', { page: 'home' }).verification).toBeUndefined();
    process.env.GOOGLE_SITE_VERIFICATION = 'abc';
    expect(buildMetadata('pt-BR', { page: 'home' }).verification).toMatchObject({ google: 'abc' });
    delete process.env.GOOGLE_SITE_VERIFICATION;
  });
});

describe('títulos e descrições', () => {
  const all = locales.flatMap((lang) => [
    getSeo(lang, { page: 'home' }),
    getSeo(lang, { page: 'cv' }),
    ...projectSlugs().map((slug) => getSeo(lang, { page: 'project', slug })),
  ]);

  it('respeitam os limites (título <= 60, descrição 70–160)', () => {
    for (const s of all) {
      expect(s.title.length, s.title).toBeLessThanOrEqual(60);
      expect(s.description.length, s.description).toBeGreaterThanOrEqual(70);
      expect(s.description.length, s.description).toBeLessThanOrEqual(160);
    }
  });

  it('são únicos entre todas as páginas e idiomas', () => {
    expect(new Set(all.map((s) => s.title)).size).toBe(all.length);
    expect(new Set(all.map((s) => s.description)).size).toBe(all.length);
  });

  it('subpáginas terminam com "Eduardo Drozda"', () => {
    for (const lang of locales) {
      expect(getSeo(lang, { page: 'cv' }).title).toMatch(/Eduardo Drozda$/);
      expect(getSeo(lang, { page: 'project', slug: 'sr-maromba' }).title).toMatch(/Eduardo Drozda$/);
    }
  });
});
