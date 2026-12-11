import type { Locale } from '@/lib/i18n';
import { projects } from './projects';
import { l, localize } from './types';

/** Títulos e descrições de busca por página. Limites: título <= 60, descrição 70–160 caracteres. */
const pages = {
  home: {
    title: l('Eduardo Drozda | Engenheiro de Software Full Stack', 'Eduardo Drozda | Full-Stack Software Engineer'),
    description: l(
      'Sou engenheiro de software sênior no Brasil desde 2016: Angular, React, Node.js e Java, com foco em arquitetura de software e IA aplicada.',
      "I'm a senior software engineer in Brazil, building since 2016 with Angular, React, Node.js and Java, focused on software architecture and applied AI.",
    ),
  },
  cv: {
    title: l('Currículo | Eduardo Drozda', 'Résumé | Eduardo Drozda'),
    description: l(
      'Meu currículo completo: experiência em PicPay, Itaú, Casas Bahia e ADIQ, stack técnica, projetos com IA, formação e certificações.',
      'My full résumé: experience at PicPay, Itaú, Casas Bahia and ADIQ, tech stack, AI projects, education and certifications.',
    ),
  },
};

const SUFFIX = ' | Eduardo Drozda';

function clip(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' '))}…`;
}

export type SeoPage = { page: 'home' } | { page: 'cv' } | { page: 'project'; slug: string };

export function getSeo(lang: Locale, ref: SeoPage): { title: string; description: string } {
  if (ref.page === 'project') {
    const project = projects.find((p) => p.slug === ref.slug);
    if (!project) throw new Error(`Projeto desconhecido: ${ref.slug}`);
    const p = localize(project, lang);
    const section = lang === 'en' ? 'Projects' : 'Projetos';
    return {
      title: `${p.title} · ${section}${SUFFIX}`,
      description: clip(`${p.tagline}. ${p.description}`, 160),
    };
  }
  return localize(pages[ref.page], lang);
}
