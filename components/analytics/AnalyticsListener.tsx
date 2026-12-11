'use client';

import { useEffect } from 'react';
import { isAnalyticsEvent, trackEvent } from '@/lib/analytics';

/**
 * Delegação única de cliques: qualquer elemento com `data-track="<evento>"` registra o evento.
 * Usa captura para ler a página de origem antes de navegação ou fechamento do menu.
 */
export function AnalyticsListener() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target.closest('[data-track]') : null;
      const name = target?.getAttribute('data-track');
      if (isAnalyticsEvent(name)) trackEvent(name);
    };
    document.addEventListener('click', onClick, { capture: true });
    return () => document.removeEventListener('click', onClick, { capture: true });
  }, []);
  return null;
}
