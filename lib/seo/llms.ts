import {
  getAi,
  getCareerHighlights,
  getCertifications,
  getEducation,
  getExperiences,
  getFaq,
  getMetrics,
  getProfile,
  getProjects,
  getSkillCategories,
} from '@/content';
import type { Locale } from '@/lib/i18n';
import { absoluteUrl, routes } from '@/lib/routes';

/** Rótulos dos arquivos llms; o conteúdo vem sempre dos acessores. */
const T = {
  en: {
    full: 'Full profile (English)',
    headline: 'Headline',
    location: 'Location',
    languages: 'Languages',
    website: 'Website',
    about: 'About',
    metrics: 'Key numbers',
    experience: 'Professional experience',
    client: 'client',
    highlights: 'Career highlights',
    projects: 'Projects',
    role: 'Role',
    features: 'Features',
    page: 'Page',
    live: 'Live site',
    noLive: 'No public URL',
    skills: 'Tech stack',
    ai: 'AI engineering',
    principles: 'Principles',
    education: 'Education',
    inProgress: 'in progress',
    certifications: 'Certifications',
    faq: 'Frequently asked questions',
    contact: 'Contact',
    remote: 'remote',
  },
  'pt-BR': {
    full: 'Perfil completo (Português)',
    headline: 'Título',
    location: 'Localização',
    languages: 'Idiomas',
    website: 'Site',
    about: 'Sobre',
    metrics: 'Números',
    experience: 'Experiência profissional',
    client: 'cliente',
    highlights: 'Destaques da carreira',
    projects: 'Projetos',
    role: 'Papel',
    features: 'Funcionalidades',
    page: 'Página',
    live: 'Site no ar',
    noLive: 'Sem endereço público',
    skills: 'Stack técnica',
    ai: 'Engenharia com IA',
    principles: 'Princípios',
    education: 'Formação',
    inProgress: 'em andamento',
    certifications: 'Certificações',
    faq: 'Perguntas frequentes',
    contact: 'Contato',
    remote: 'remoto',
  },
} as const satisfies Record<Locale, Record<string, string>>;

const url = (path: string) => absoluteUrl(path);

function location(lang: Locale) {
  const p = getProfile(lang);
  return `${p.location.country} (${T[lang].remote})`;
}

/** `/llms.txt` (convenção llmstxt.org): em inglês, com links para as páginas e PDFs nos dois idiomas. */
export function buildLlmsTxt(): string {
  const en = getProfile('en');
  const pt = getProfile('pt-BR');
  const projectsEn = getProjects('en');
  const lines = [
    `# ${en.name}`,
    '',
    `> ${en.summary}`,
    '',
    `- Headline (EN): ${en.headline}`,
    `- Headline (PT-BR): ${pt.headline}`,
    `- Location: ${location('en')}`,
    `- Email: ${en.email}`,
    `- Languages: ${en.languages.map((l) => `${l.name} (${l.level})`).join(', ')}`,
    '',
    'The site is bilingual: Portuguese (pt-BR) at the root and English under `/en`. Every fact below also appears as server-rendered text on the pages.',
    '',
    '## Profile',
    '',
    `- [Home (English)](${url(routes.home('en'))}): who Eduardo is, AI engineering, tech stack, projects, experience and contact`,
    `- [Home (Portuguese)](${url(routes.home('pt-BR'))}): the same page in Brazilian Portuguese`,
    `- [Résumé (English)](${url(routes.cv('en'))}): full résumé with every role, highlights, education, certifications and FAQ`,
    `- [Résumé (Portuguese)](${url(routes.cv('pt-BR'))}): the full résumé in Brazilian Portuguese`,
    `- [Résumé PDF (English)](${url(en.resumePdf)}): official résumé file in English`,
    `- [Résumé PDF (Portuguese)](${url(pt.resumePdf)}): official résumé file in Brazilian Portuguese`,
    '',
    '## Projects',
    '',
    ...projectsEn.map(
      (p) =>
        `- [${p.title}](${url(routes.project('en', p.slug))}): ${p.tagline}. ${p.role} ([Portuguese](${url(routes.project('pt-BR', p.slug))}))`,
    ),
    '',
    '## Contact',
    '',
    `- Email: ${en.email}`,
    `- [LinkedIn](${en.links.linkedin}): professional profile`,
    `- [GitHub](${en.links.github}): public code`,
    '',
    '## Optional',
    '',
    `- [Full profile in Markdown](${url('/llms-full.txt')}): complete profile (experience, projects, skills, AI, education, FAQ) in English followed by Portuguese`,
    `- [Sitemap](${url('/sitemap.xml')}): every page in both languages`,
    '',
  ];
  return lines.join('\n');
}

function fullProfile(lang: Locale): string {
  const t = T[lang];
  const p = getProfile(lang);
  const ai = getAi(lang);
  const out: string[] = [
    `# ${p.name}: ${t.full}`,
    '',
    `> ${p.summary}`,
    '',
    `- ${t.headline}: ${p.headline}`,
    `- ${t.location}: ${location(lang)}`,
    `- Email: ${p.email}`,
    `- LinkedIn: ${p.links.linkedin}`,
    `- GitHub: ${p.links.github}`,
    `- ${t.languages}: ${p.languages.map((l) => `${l.name} (${l.level})`).join(', ')}`,
    `- ${t.website}: ${url(routes.home(lang))}`,
    '',
    `## ${t.about}`,
    '',
    ...p.bio.flatMap((para) => [para, '']),
    `## ${t.metrics}`,
    '',
    ...getMetrics(lang).map((m) => `- ${m.value}: ${m.label}`),
    '',
    `## ${t.experience}`,
    '',
  ];

  for (const exp of getExperiences(lang)) {
    const clients = exp.clients.length ? ` (${t.client}: ${exp.clients.join(', ')})` : '';
    out.push(`### ${exp.role}, ${exp.company}${clients}`, '', `${exp.period} · ${exp.duration}`, '', exp.context, '');
    out.push(...exp.highlights.map((h) => `- ${h}`), '', `Stack: ${exp.stack.join(', ')}`, '');
  }

  out.push(`## ${t.highlights}`, '');
  for (const h of getCareerHighlights(lang)) out.push(`- **${h.title}** (${h.company}), ${h.metric}: ${h.text}`);
  out.push('', `## ${t.projects}`, '');

  for (const pr of getProjects(lang)) {
    out.push(`### ${pr.title}`, '', `${pr.tagline}.`, '', pr.description, '');
    out.push(`- ${t.role}: ${pr.role}`);
    out.push(`- ${t.page}: ${url(routes.project(lang, pr.slug))}`);
    out.push(`- ${t.live}: ${pr.url ?? t.noLive}`);
    out.push(`- Stack: ${pr.stack.join(', ')}`, '', `${t.features}:`, '', ...pr.features.map((f) => `- ${f}`), '');
  }

  out.push(`## ${t.skills}`, '');
  for (const c of getSkillCategories(lang)) out.push(`- **${c.name}**: ${c.description} ${c.items.join(', ')}.`);
  out.push('', `## ${t.ai}`, '');
  for (const c of ai.capabilities) out.push(`- **${c.title}**: ${c.body} (${c.tools})`);
  out.push('', `${t.principles}:`, '');
  for (const pr of ai.principles) out.push(`- **${pr.title}**: ${pr.body}`);

  out.push('', `## ${t.education}`, '');
  for (const ed of getEducation(lang)) {
    const when = ed.inProgress ? t.inProgress : `${ed.start}–${ed.end}`;
    out.push(`- ${ed.degree}, ${ed.institution} (${when})`);
  }
  out.push('', `## ${t.certifications}`, '', ...getCertifications().map((c) => `- ${c}`), '');

  out.push(`## ${t.faq}`, '');
  for (const f of getFaq(lang)) out.push(`### ${f.question}`, '', f.answer, '');

  out.push(`## ${t.contact}`, '', `- Email: ${p.email}`, `- LinkedIn: ${p.links.linkedin}`, `- GitHub: ${p.links.github}`, '');
  return out.join('\n');
}

/** `/llms-full.txt`: perfil completo em inglês seguido de português. */
export function buildLlmsFullTxt(): string {
  return `${fullProfile('en')}\n---\n\n${fullProfile('pt-BR')}`;
}
