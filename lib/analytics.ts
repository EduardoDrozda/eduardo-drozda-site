import { track } from '@vercel/analytics';

/** Lista fechada de eventos de conversão. Nenhuma outra propriedade além de `lang` e `path` é enviada. */
export const ANALYTICS_EVENTS = [
  'projects_view',
  'cv_open',
  'github_open',
  'linkedin_open',
  'project_live_open',
  'lang_switch',
  'contact_success',
] as const;

export type AnalyticsEvent = (typeof ANALYTICS_EVENTS)[number];

export const isAnalyticsEvent = (value: unknown): value is AnalyticsEvent =>
  typeof value === 'string' && (ANALYTICS_EVENTS as readonly string[]).includes(value);

/** Registra um evento com o idioma e o caminho da página atual (sem dados pessoais). */
export function trackEvent(event: AnalyticsEvent): void {
  if (typeof window === 'undefined') return;
  track(event, { lang: document.documentElement.lang, path: window.location.pathname });
}
