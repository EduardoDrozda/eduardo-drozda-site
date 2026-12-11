'use client';

import Link from 'next/link';
import { useLocale } from '@/components/i18n/LocaleProvider';
import { ui } from '@/content/ui';
import { localize } from '@/content/types';
import { routes } from '@/lib/routes';

/** Conteúdo da 404 localizada (cliente: lê o idioma do contexto). */
export function NotFoundContent() {
  const lang = useLocale();
  const t = localize(ui.notFound, lang);
  return (
    <main id="conteudo" className="flex min-h-dvh flex-col items-center justify-center gap-6 px-5 text-center">
      <p className="type-mono-label text-neon-magenta">{t.code}</p>
      <h1 className="type-display-section-m md:type-display-section text-text-primary">{t.title}</h1>
      <p className="type-body-l text-text-secondary">{t.body}</p>
      <Link href={routes.home(lang)} className="type-button-label text-neon-cyan underline-offset-4 hover:underline">
        {t.back}
      </Link>
    </main>
  );
}
