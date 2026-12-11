import { expect, test, type APIRequestContext } from '@playwright/test';
import robotsParser from 'robots-parser';

const SITE = 'https://www.eduardodrozda.com';
const SLUGS = ['scalare-orbit', 'sr-maromba', 'intraact', 'recruta-simples', 'jaque-rosa'];
const PAGES = [
  '/',
  '/cv',
  ...SLUGS.map((s) => `/projetos/${s}`),
  '/en',
  '/en/cv',
  ...SLUGS.map((s) => `/en/projects/${s}`),
];

/** Extrai metadados do HTML servido (sem executar JavaScript). */
async function head(request: APIRequestContext, path: string) {
  const res = await request.get(path, { maxRedirects: 0 });
  expect(res.status(), path).toBe(200);
  const html = await res.text();
  const attr = (re: RegExp) => html.match(re)?.[1];
  const all = (re: RegExp) => [...html.matchAll(re)].map((m) => m[1]!);
  return {
    html,
    title: attr(/<title>([^<]*)<\/title>/),
    description: attr(/<meta name="description" content="([^"]*)"/),
    canonical: attr(/<link rel="canonical" href="([^"]*)"/),
    hreflang: Object.fromEntries(
      [...html.matchAll(/<link rel="alternate" hrefLang="([^"]+)" href="([^"]+)"/g)].map((m) => [m[1]!, m[2]!]),
    ),
    ogImage: attr(/<meta property="og:image" content="([^"]*)"/),
    ogWidth: attr(/<meta property="og:image:width" content="([^"]*)"/),
    ogHeight: attr(/<meta property="og:image:height" content="([^"]*)"/),
    jsonLd: all(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g),
  };
}

const decode = (s: string) => s.replace(/&amp;/g, '&').replace(/&#x27;/g, "'").replace(/&quot;/g, '"');

test.describe('metadados', () => {
  test('títulos e descrições únicos e dentro dos limites; canonical e hreflang recíprocos', async ({ request }) => {
    const titles = new Set<string>();
    const descriptions = new Set<string>();
    for (const path of PAGES) {
      const h = await head(request, path);
      const title = decode(h.title ?? '');
      const description = decode(h.description ?? '');
      expect(title.length, `${path} title`).toBeGreaterThan(10);
      expect(title.length, `${path} title`).toBeLessThanOrEqual(70);
      expect(description.length, `${path} description`).toBeGreaterThanOrEqual(70);
      expect(description.length, `${path} description`).toBeLessThanOrEqual(160);
      titles.add(title);
      descriptions.add(description);

      expect(h.canonical, path).toBe(`${SITE}${path === '/' ? '' : path}`.replace(/\/$/, '') || SITE);
      expect(Object.keys(h.hreflang).sort(), path).toEqual(['en', 'pt-BR', 'x-default']);
      expect(h.hreflang['x-default'], path).toBe(h.hreflang['pt-BR']);
      // reciprocidade: a versão no outro idioma aponta de volta para esta
      const other = await head(request, new URL(path.startsWith('/en') ? h.hreflang['pt-BR']! : h.hreflang.en!).pathname);
      expect(other.hreflang, path).toEqual(h.hreflang);
    }
    expect(titles.size).toBe(PAGES.length);
    expect(descriptions.size).toBe(PAGES.length);
  });

  test('og:image responde PNG 1200×630 e as dimensões declaradas batem', async ({ request }) => {
    for (const path of ['/', '/cv', '/projetos/scalare-orbit', '/en', '/en/cv', '/en/projects/intraact']) {
      const h = await head(request, path);
      expect(h.ogWidth).toBe('1200');
      expect(h.ogHeight).toBe('630');
      expect(h.ogImage, path).toMatch(new RegExp(`^${SITE}/`));
      const res = await request.get(new URL(h.ogImage!).pathname, { maxRedirects: 0 });
      expect(res.status(), h.ogImage).toBe(200);
      expect(res.headers()['content-type']).toBe('image/png');
      const png = await res.body();
      expect([png.readUInt32BE(16), png.readUInt32BE(20)], h.ogImage).toEqual([1200, 630]);
    }
  });

  test('404 tem noindex', async ({ request }) => {
    const res = await request.get('/nao-existe');
    expect(res.status()).toBe(404);
    expect(await res.text()).toMatch(/<meta name="robots" content="noindex/);
  });

  test('ícones e manifest: todos respondem 200 e theme-color é bg/void', async ({ request }) => {
    const h = await head(request, '/');
    expect(h.html).toContain('<meta name="theme-color" content="#07030F"');
    expect(h.html).toContain('<link rel="manifest" href="/manifest.webmanifest"');
    const manifest = await (await request.get('/manifest.webmanifest')).json();
    expect(manifest.theme_color).toBe('#07030F');
    expect(manifest.background_color).toBe('#07030F');
    expect(manifest.icons.some((i: { purpose?: string }) => i.purpose === 'maskable')).toBe(true);
    const icons = [
      ...manifest.icons.map((i: { src: string }) => i.src),
      ...[...h.html.matchAll(/<link rel="(?:icon|apple-touch-icon)" href="([^"]+)"/g)].map((m) => m[1]),
    ];
    expect(icons.length).toBeGreaterThanOrEqual(5);
    for (const src of icons) expect((await request.get(src)).status(), src).toBe(200);
  });
});

test.describe('sitemap e robots', () => {
  test('sitemap tem as 14 URLs no host www, sem "#", com alternates', async ({ request }) => {
    const xml = await (await request.get('/sitemap.xml')).text();
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]!);
    expect(locs.sort()).toEqual(PAGES.map((p) => (p === '/' ? `${SITE}/` : `${SITE}${p}`)).sort());
    expect(xml).not.toContain('#');
    expect(xml).toContain('hreflang="en"');
    expect(xml).toContain('<lastmod>');
  });

  test('robots libera robôs de IA e aponta o sitemap', async ({ request }) => {
    const body = await (await request.get('/robots.txt')).text();
    expect(body).toContain(`Sitemap: ${SITE}/sitemap.xml`);
    const robots = robotsParser(`${SITE}/robots.txt`, body);
    for (const agent of ['ClaudeBot', 'GPTBot', 'PerplexityBot', 'Google-Extended', 'CCBot', 'Googlebot']) {
      expect(robots.isAllowed(`${SITE}/cv`, agent), agent).toBe(true);
      expect(robots.isAllowed(`${SITE}/en/projects/scalare-orbit`, agent), agent).toBe(true);
    }
  });
});

test.describe('dados estruturados', () => {
  test('cada página tem um único JSON-LD válido, com @id resolvidos e sem placeholders', async ({ request }) => {
    for (const path of PAGES) {
      const h = await head(request, path);
      expect(h.jsonLd, path).toHaveLength(1);
      const data = JSON.parse(h.jsonLd[0]!);
      expect(data['@context']).toBe('https://schema.org');
      const nodes: Record<string, unknown>[] = data['@graph'];
      const ids = new Set(nodes.map((n) => n['@id']));
      const refs = [...h.jsonLd[0]!.matchAll(/\{"@id":"([^"]+)"\}/g)].map((m) => m[1]);
      for (const id of refs) expect(ids, `${path} → ${id}`).toContain(id);
      expect(h.jsonLd[0], path).not.toMatch(/"Universidade"|"Freelancer"|""|G-XXXX|contato@eduardodrozda|telephone/);
      expect(nodes.map((n) => n['@type']), path).toEqual(expect.arrayContaining(['WebSite', 'Person']));
    }
  });

  test('/projetos/scalare-orbit descreve o projeto e o breadcrumb', async ({ request }) => {
    const h = await head(request, '/projetos/scalare-orbit');
    const nodes: Record<string, unknown>[] = JSON.parse(h.jsonLd[0]!)['@graph'];
    expect(nodes.find((n) => n['@type'] === 'SoftwareApplication')).toMatchObject({
      name: 'Scalare Orbit',
      creator: { '@id': `${SITE}/#person` },
    });
    const crumbs = nodes.find((n) => n['@type'] === 'BreadcrumbList')!.itemListElement as { name: string }[];
    expect(crumbs.map((c) => c.name)).toEqual(['Início', 'Projetos', 'Scalare Orbit']);
  });
});

test.describe('GEO', () => {
  test('/llms.txt é Markdown real (não HTML) gerado do conteúdo', async ({ request }) => {
    const res = await request.get('/llms.txt', { maxRedirects: 0 });
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toMatch(/^text\/markdown/);
    const body = await res.text();
    expect(body.startsWith('# Eduardo Drozda')).toBe(true);
    expect(body).not.toContain('<html');
  });

  test('/llms-full.txt traz o perfil completo nos dois idiomas, sem telefone', async ({ request }) => {
    const res = await request.get('/llms-full.txt');
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toMatch(/^text\/markdown/);
    const body = await res.text();
    expect(body).toContain('Professional experience');
    expect(body).toContain('Experiência profissional');
    expect(body.match(/eduardodrozda@outlook\.com/g)!.length).toBeGreaterThanOrEqual(2);
    expect(body).not.toMatch(/99985|\+55/);
  });

  test.describe('sem JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('resumo citável e fatos em texto semântico na home e no CV', async ({ page }) => {
      for (const path of ['/', '/cv', '/en', '/en/cv']) {
        await page.goto(path);
        await expect(page.getByRole('heading', { level: 1 }), path).toHaveText(/Eduardo Drozda/i);
        const summary = page.locator('p', { hasText: /^(Sou engenheiro|I'm a senior software engineer)/ }).first();
        await expect(summary, path).toContainText(/Brasil|Brazil/);
        await expect(summary, path).not.toContainText('Maringá');
        await expect(summary, path).toContainText('2016');
      }
      await page.goto('/');
      await expect(page.getByRole('region', { name: 'Tecnologias' }).getByText('LangGraph').first()).toBeAttached();
      await page.goto('/cv');
      expect(await page.locator('time[datetime]').count()).toBeGreaterThanOrEqual(12);
    });
  });

  test('nome, título, local e links idênticos entre página, Person e llms.txt', async ({ request, page }) => {
    const llms = await (await request.get('/llms.txt')).text();
    for (const [path, lang] of [
      ['/cv', 'PT-BR'],
      ['/en/cv', 'EN'],
    ] as const) {
      const h = await head(request, path);
      const person = JSON.parse(h.jsonLd[0]!)['@graph'].find((n: { '@type': string }) => n['@type'] === 'Person');
      await page.goto(path);
      const visibleHeadline = await page.locator('main p').filter({ hasText: person.jobTitle }).first().innerText();
      expect(visibleHeadline).toBe(person.jobTitle);
      expect(llms).toContain(`- Headline (${lang}): ${person.jobTitle}`);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(person.name);
      expect(llms.startsWith(`# ${person.name}`)).toBe(true);
      expect(person.address).toEqual({ '@type': 'PostalAddress', addressCountry: 'BR' });
      expect(llms).toContain('- Location: Brazil (remote)');
      expect(llms).not.toMatch(/Maringá|Paraná/);
      for (const link of person.sameAs as string[]) {
        expect(llms).toContain(`(${link})`);
        await expect(page.locator(`a[href="${link}"]`).first()).toBeAttached();
      }
    }
  });
});
