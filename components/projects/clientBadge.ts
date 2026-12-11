import type { Locale } from '@/lib/i18n';

/** Texto do badge da empresa: "Produto Scalare" (produto próprio) ou "Projeto Scalare" (entregue por ela). */
export function clientBadge(project: { client?: string; ownProduct?: boolean }, lang: Locale): string | null {
  if (!project.client) return null;
  if (lang === 'en') return `${project.client} ${project.ownProduct ? 'product' : 'project'}`;
  return `${project.ownProduct ? 'Produto' : 'Projeto'} ${project.client}`;
}
