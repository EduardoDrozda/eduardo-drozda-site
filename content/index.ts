/**
 * Ponto único de leitura do conteúdo do portfólio.
 * UI, JSON-LD, llms.txt e sitemap DEVEM usar estes acessores — nunca repetir fatos.
 */
import type { Locale } from '@/lib/i18n';
import { aiCapabilities, aiPipeline, aiPrinciples, aiTerminal } from './ai';
import { certifications, education } from './education';
import { experiences, formatDuration, formatPeriod } from './experience';
import { buildFaq } from './faq';
import { contentMeta } from './meta';
import { metrics, profile } from './profile';
import { careerHighlights, projects } from './projects';
import { skillCategories, tickerItems } from './skills';
import { localize } from './types';
import { ui } from './ui';

export { contentMeta };
export type { Experience } from './experience';
export type { Project, ProjectKind } from './projects';
export type { Localized, Resolved, YearMonth } from './types';

export const getProfile = (lang: Locale) => localize(profile, lang);
export const getMetrics = (lang: Locale) => localize(metrics, lang);
export const getUi = (lang: Locale) => localize(ui, lang);

export const getExperiences = (lang: Locale) =>
  experiences.map((exp) => ({
    ...localize(exp, lang),
    period: formatPeriod(exp.start, exp.end)[lang],
    duration: formatDuration(exp.start, exp.end)[lang],
  }));

export const getProjects = (lang: Locale) => localize(projects, lang);
export const getProject = (lang: Locale, slug: string) => getProjects(lang).find((p) => p.slug === slug);
export const projectSlugs = () => projects.map((p) => p.slug);

export const getCareerHighlights = (lang: Locale) => localize(careerHighlights, lang);
export const getSkillCategories = (lang: Locale) => localize(skillCategories, lang);
export const getTickerItems = () => tickerItems;

export const getAi = (lang: Locale) => ({
  capabilities: localize(aiCapabilities, lang),
  pipeline: aiPipeline,
  principles: localize(aiPrinciples, lang),
  terminal: localize(aiTerminal, lang),
});

export const getEducation = (lang: Locale) => localize(education, lang);
export const getCertifications = () => certifications;
export const getFaq = (lang: Locale) => buildFaq(lang);

/** Dados brutos (bilíngues) — usados pelos testes e por geradores que precisam dos dois idiomas. */
export const rawContent = {
  profile,
  metrics,
  experiences,
  projects,
  careerHighlights,
  skillCategories,
  tickerItems,
  aiCapabilities,
  aiPrinciples,
  aiTerminal,
  education,
  certifications,
  ui,
};
