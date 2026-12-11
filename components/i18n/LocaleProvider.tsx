'use client';

import { createContext, useContext, useEffect, type ReactNode } from 'react';
import { restoreSection } from '@/lib/lang-scroll';
import { defaultLocale, type Locale } from '@/lib/i18n';

const LocaleContext = createContext<Locale>(defaultLocale);

/** Disponibiliza o idioma da rota para componentes cliente que não recebem params (ex.: not-found). */
export function LocaleProvider({ lang, children }: { lang: Locale; children: ReactNode }) {
  // Depois de uma troca de idioma, volta para a mesma seção em que o visitante estava.
  useEffect(() => {
    const frame = requestAnimationFrame(() => restoreSection(window.location.pathname));
    return () => cancelAnimationFrame(frame);
  }, [lang]);
  return <LocaleContext value={lang}>{children}</LocaleContext>;
}

export const useLocale = () => useContext(LocaleContext);
