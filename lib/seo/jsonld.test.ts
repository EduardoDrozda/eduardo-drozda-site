import { describe, expect, it } from 'vitest';
import { contentMeta, projectSlugs } from '@/content';
import { locales } from '@/lib/i18n';
import { buildGraph, ids, person, project, serializeJsonLd, type JsonLdPage } from './jsonld';

type Node = Record<string, unknown> & { '@type': string | string[]; '@id'?: string };

const pages: JsonLdPage[] = [{ page: 'home' }, { page: 'cv' }, ...projectSlugs().map((slug) => ({ page: 'project' as const, slug }))];

function nodesOf(lang: (typeof locales)[number], page: JsonLdPage): Node[] {
  return (buildGraph(lang, page) as unknown as { '@graph': Node[] })['@graph'];
}

/** Todos os `{ "@id": ... }` sem outras chaves (referências) encontrados recursivamente. */
function references(value: unknown, out: string[] = []): string[] {
  if (Array.isArray(value)) value.forEach((v) => references(v, out));
  else if (value && typeof value === 'object') {
    const keys = Object.keys(value);
    if (keys.length === 1 && keys[0] === '@id') out.push((value as { '@id': string })['@id']);
    else Object.values(value).forEach((v) => references(v, out));
  }
  return out;
}

function strings(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) value.forEach((v) => strings(v, out));
  else if (value && typeof value === 'object') Object.values(value).forEach((v) => strings(v, out));
  return out;
}

describe('Person', () => {
  for (const lang of locales) {
    const p = person(lang) as unknown as Record<string, unknown>;

    it(`${lang}: campos obrigatórios presentes`, () => {
      for (const key of ['name', 'jobTitle', 'description', 'image', 'url', 'email', 'address', 'sameAs', 'knowsAbout', 'knowsLanguage', 'alumniOf', 'hasCredential']) {
        expect(p[key], key).toBeTruthy();
      }
      expect(p.email).toBe('eduardodrozda@outlook.com');
      expect(p.sameAs).toEqual(['https://www.linkedin.com/in/eduardodrozda/', 'https://github.com/EduardoDrozda']);
      expect(p.address).toEqual({ '@type': 'PostalAddress', addressCountry: 'BR' });
    });

    it(`${lang}: 7 experiências como OrganizationRole, com o papel do PicPay`, () => {
      const roles = (p.alumniOf as Node[]).filter((n) => n['@type'] === 'OrganizationRole');
      expect(roles).toHaveLength(7);
      expect(roles.find((r) => (r.alumniOf as { name: string }).name === 'PicPay')).toMatchObject({
        roleName: 'Senior Software Engineer',
        startDate: '2022-06',
        endDate: '2024-07',
      });
    });

    it(`${lang}: formação (UniCesumar, UniPDS em andamento) e certificações`, () => {
      const json = JSON.stringify(p);
      expect(json).toContain('UniCesumar');
      expect(json).toContain('UniPDS');
      expect(json).toMatch(lang === 'en' ? /in progress/ : /em andamento/);
      expect(json).toContain('NestJS Masterclass');
    });

    it(`${lang}: sem placeholders nem telefone`, () => {
      const values = strings(p);
      for (const bad of ['Universidade', 'Freelancer', '', 'G-XXXXXXX']) expect(values).not.toContain(bad);
      expect(JSON.stringify(p)).not.toMatch(/telephone|99985|\+55/);
    });
  }
});

describe('projetos', () => {
  it('Scalare Orbit é SoftwareApplication criada pela Person', () => {
    expect(project('pt-BR', 'scalare-orbit')).toMatchObject({
      '@type': 'SoftwareApplication',
      name: 'Scalare Orbit',
      applicationCategory: 'BusinessApplication',
      creator: { '@id': ids.person },
    });
  });

  it('Jaque Rosa é WebSite; Sr. Maromba não tem url', () => {
    expect(project('en', 'jaque-rosa')['@type' as never]).toBe('WebSite');
    const maromba = project('pt-BR', 'sr-maromba') as unknown as Record<string, unknown>;
    expect(maromba.applicationCategory).toBe('HealthApplication');
    expect(maromba.url).toBeUndefined();
  });

  it('breadcrumb Home → Projetos → Scalare Orbit', () => {
    const crumbs = nodesOf('pt-BR', { page: 'project', slug: 'scalare-orbit' }).find((n) => n['@type'] === 'BreadcrumbList');
    const items = crumbs?.itemListElement as { name: string; position: number }[];
    expect(items.map((i) => i.name)).toEqual(['Início', 'Projetos', 'Scalare Orbit']);
    expect(items.map((i) => i.position)).toEqual([1, 2, 3]);
  });
});

describe('@graph por página', () => {
  for (const lang of locales) {
    for (const page of pages) {
      const label = `${lang} ${page.page}${'slug' in page ? `/${page.slug}` : ''}`;

      it(`${label}: todos os @id referenciados existem no grafo`, () => {
        const nodes = nodesOf(lang, page);
        const defined = new Set(nodes.map((n) => n['@id']).filter(Boolean));
        expect(defined.size).toBe(nodes.length);
        for (const id of references(nodes)) expect(defined, id).toContain(id);
        for (const id of defined) expect(id).toMatch(/^https:\/\/www\.eduardodrozda\.com\//);
      });
    }

    it(`${lang}: home tem WebSite, Person e ProfilePage ligados`, () => {
      const nodes = nodesOf(lang, { page: 'home' });
      expect(nodes.map((n) => n['@type'])).toEqual(['WebSite', 'Person', 'ProfilePage']);
      expect(nodes[2]).toMatchObject({ mainEntity: { '@id': ids.person }, isPartOf: { '@id': ids.website }, dateModified: contentMeta.updatedAt });
    });
  }
});

describe('serializeJsonLd', () => {
  it('escapa "<" para não fechar o <script>', () => {
    const out = serializeJsonLd({ '@context': 'https://schema.org', '@graph': [{ '@type': 'Thing', name: '</script><b>' }] });
    expect(out).not.toContain('<');
    expect(JSON.parse(out)['@graph'][0].name).toBe('</script><b>');
  });
});
