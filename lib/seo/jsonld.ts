import type {
  BreadcrumbList,
  EducationalOccupationalCredential,
  Graph,
  Organization,
  OrganizationRole,
  Person,
  ProfilePage,
  SoftwareApplication,
  Thing,
  WebPage,
  WebSite,
} from 'schema-dts';
import {
  contentMeta,
  getCertifications,
  getEducation,
  getExperiences,
  getProfile,
  getProject,
  getSkillCategories,
  getUi,
  type ProjectKind,
} from '@/content';
import { getSeo } from '@/content/seo';
import type { Locale } from '@/lib/i18n';
import { absoluteUrl, routes, SITE_URL } from '@/lib/routes';

/** `@id` estáveis no host www: a mesma entidade é referenciada por todas as páginas e idiomas. */
export const ids = {
  website: `${SITE_URL}/#website`,
  person: `${SITE_URL}/#person`,
  page: (path: string) => `${absoluteUrl(path)}#webpage`,
  profile: (path: string) => `${absoluteUrl(path)}#profile`,
  breadcrumb: (path: string) => `${absoluteUrl(path)}#breadcrumb`,
  project: (slug: string) => `${absoluteUrl(routes.project('pt-BR', slug))}#project`,
};

const ref = (id: string) => ({ '@id': id });

const APPLICATION_CATEGORY: Record<Exclude<ProjectKind, 'website'>, string> = {
  business: 'BusinessApplication',
  health: 'HealthApplication',
  education: 'EducationalApplication',
};

/** Tópicos de conhecimento: núcleo da stack + IA (os mesmos exibidos nas seções Stack e IA). */
const AI_TOPICS = ['Generative AI', 'LLM agents', 'LangGraph', 'Model Context Protocol (MCP)', 'Spec-Driven Development'];

export function website(): WebSite {
  const profile = getProfile('pt-BR');
  return {
    '@type': 'WebSite',
    '@id': ids.website,
    url: `${SITE_URL}/`,
    name: profile.name,
    description: getSeo('pt-BR', { page: 'home' }).description,
    inLanguage: ['pt-BR', 'en'],
    author: ref(ids.person),
    publisher: ref(ids.person),
  };
}

export function person(lang: Locale): Person {
  const profile = getProfile(lang);
  const education = getEducation(lang);
  const knowsAbout = [...new Set([...getSkillCategories(lang).flatMap((c) => c.items), ...AI_TOPICS])];

  const roles: OrganizationRole<Organization, 'alumniOf'>[] = getExperiences(lang).map((exp) => ({
    '@type': 'OrganizationRole',
    alumniOf: { '@type': 'Organization', name: exp.company },
    roleName: exp.role,
    startDate: exp.start,
    endDate: exp.end,
    description: exp.clients.length ? `${lang === 'en' ? 'Client' : 'Cliente'}: ${exp.clients.join(', ')}. ${exp.context}` : exp.context,
  }));

  const degrees: EducationalOccupationalCredential[] = education.map((ed) => ({
    '@type': 'EducationalOccupationalCredential',
    name: ed.inProgress ? `${ed.degree} (${lang === 'en' ? 'in progress' : 'em andamento'})` : ed.degree,
    credentialCategory: ed.inProgress ? (lang === 'en' ? 'Postgraduate program' : 'Pós-graduação') : lang === 'en' ? 'degree' : 'graduação',
    recognizedBy: { '@type': 'CollegeOrUniversity', name: ed.institution },
    ...(ed.end && !ed.inProgress ? { dateCreated: ed.end } : {}),
  }));

  const certificates: EducationalOccupationalCredential[] = getCertifications().map((name) => ({
    '@type': 'EducationalOccupationalCredential',
    name,
    credentialCategory: lang === 'en' ? 'certificate' : 'certificado',
  }));

  return {
    '@type': 'Person',
    '@id': ids.person,
    name: profile.name,
    givenName: profile.givenName,
    familyName: profile.familyName,
    jobTitle: profile.headline,
    description: profile.summary,
    url: absoluteUrl(routes.home(lang)),
    image: {
      '@type': 'ImageObject',
      url: absoluteUrl(profile.photo.poster),
      width: `${profile.photo.width}`,
      height: `${profile.photo.height}`,
      caption: profile.photo.alt,
    },
    email: profile.email,
    address: {
      '@type': 'PostalAddress',
      addressCountry: profile.location.countryCode,
    },
    nationality: { '@type': 'Country', name: profile.location.country },
    sameAs: [profile.links.linkedin, profile.links.github],
    knowsAbout,
    knowsLanguage: profile.languages.map((l) => ({ '@type': 'Language', name: l.name, alternateName: l.code })),
    alumniOf: [
      ...education.map((ed) => ({ '@type': 'CollegeOrUniversity' as const, name: ed.institution })),
      ...roles,
    ],
    hasCredential: [...degrees, ...certificates],
  };
}

function profilePage(lang: Locale, page: 'home' | 'cv'): ProfilePage {
  const path = page === 'cv' ? routes.cv(lang) : routes.home(lang);
  const { title, description } = getSeo(lang, { page });
  return {
    '@type': 'ProfilePage',
    '@id': ids.profile(path),
    url: absoluteUrl(path),
    name: title,
    description,
    inLanguage: lang,
    isPartOf: ref(ids.website),
    mainEntity: ref(ids.person),
    about: ref(ids.person),
    dateModified: contentMeta.updatedAt,
    ...(page === 'cv' ? { breadcrumb: ref(ids.breadcrumb(path)) } : {}),
  };
}

function breadcrumbs(lang: Locale, path: string, trail: { name: string; url?: string }[]): BreadcrumbList {
  return {
    '@type': 'BreadcrumbList',
    '@id': ids.breadcrumb(path),
    itemListElement: trail.map((crumb, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: crumb.name,
      ...(crumb.url ? { item: absoluteUrl(crumb.url) } : {}),
    })),
  };
}

export function project(lang: Locale, slug: string): Thing {
  const p = getProject(lang, slug);
  if (!p) throw new Error(`Projeto desconhecido: ${slug}`);
  const base = {
    '@id': ids.project(slug),
    name: p.title,
    description: p.description,
    ...(p.url ? { url: p.url } : {}),
    ...(p.image ? { image: absoluteUrl(p.image.src) } : {}),
    keywords: p.stack.join(', '),
    creator: ref(ids.person),
    author: ref(ids.person),
    inLanguage: 'pt-BR',
  };
  if (p.kind === 'website') return { '@type': 'WebSite', ...base } satisfies WebSite;
  return {
    '@type': 'SoftwareApplication',
    ...base,
    applicationCategory: APPLICATION_CATEGORY[p.kind],
    operatingSystem: p.kind === 'health' ? 'Android, iOS, Web' : 'Web',
    featureList: p.features,
    ...(p.client ? { producer: { '@type': 'Organization', name: p.client } } : {}),
  } satisfies SoftwareApplication;
}

export type JsonLdPage = { page: 'home' } | { page: 'cv' } | { page: 'project'; slug: string };

/** `@graph` completo de uma página: sempre inclui WebSite e Person para que todos os `@id` resolvam. */
export function buildGraph(lang: Locale, page: JsonLdPage): Graph {
  const nodes: Thing[] = [website(), person(lang)];
  const nav = getUi(lang).nav;

  if (page.page === 'home') nodes.push(profilePage(lang, 'home'));

  if (page.page === 'cv') {
    const path = routes.cv(lang);
    nodes.push(
      profilePage(lang, 'cv'),
      breadcrumbs(lang, path, [{ name: nav.home, url: routes.home(lang) }, { name: lang === 'en' ? 'Résumé' : 'Currículo' }]),
    );
  }

  if (page.page === 'project') {
    const path = routes.project(lang, page.slug);
    const { title, description } = getSeo(lang, page);
    const item = project(lang, page.slug);
    const webPage: WebPage = {
      '@type': 'WebPage',
      '@id': ids.page(path),
      url: absoluteUrl(path),
      name: title,
      description,
      inLanguage: lang,
      isPartOf: ref(ids.website),
      about: ref(ids.project(page.slug)),
      author: ref(ids.person),
      breadcrumb: ref(ids.breadcrumb(path)),
      dateModified: contentMeta.updatedAt,
    };
    nodes.push(
      webPage,
      item,
      breadcrumbs(lang, path, [
        { name: nav.home, url: routes.home(lang) },
        { name: nav.projects, url: routes.home(lang, 'projetos') },
        { name: getProject(lang, page.slug)!.title },
      ]),
    );
  }

  return { '@context': 'https://schema.org', '@graph': nodes };
}

/** Serializa para dentro de `<script>`: escapa `<` para impedir o fechamento prematuro da tag. */
export function serializeJsonLd(graph: Graph): string {
  return JSON.stringify(graph).replace(/</g, '\\u003c');
}
