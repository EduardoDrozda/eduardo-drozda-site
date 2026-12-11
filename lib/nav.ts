import { getUi } from '@/content';
import type { Locale } from './i18n';
import { routes } from './routes';

export const SECTION_IDS = ['sobre', 'ia', 'stack', 'projetos', 'experiencia', 'contato'] as const;
export type SectionId = (typeof SECTION_IDS)[number];

export interface NavItem {
  id: SectionId;
  label: string;
  href: string;
  badge?: string;
}

export function navItems(lang: Locale): NavItem[] {
  const t = getUi(lang).nav;
  const labels: Record<SectionId, string> = {
    sobre: t.about,
    ia: t.ai,
    stack: t.stack,
    projetos: t.projects,
    experiencia: t.experience,
    contato: t.contact,
  };
  return SECTION_IDS.map((id) => ({
    id,
    label: labels[id],
    href: routes.home(lang, id),
    ...(id === 'ia' ? { badge: t.newBadge } : {}),
  }));
}
