import type { ReactNode } from 'react';
import { getProfile, getUi } from '@/content';
import { readContactConfig } from '@/lib/contact/config';
import { issueToken } from '@/lib/contact/token';
import type { Locale } from '@/lib/i18n';
import { routes } from '@/lib/routes';
import { ContactForm } from './ContactForm';

/**
 * Formulário ativo só quando o envio está configurado; sem configuração a seção mostra o estado
 * indisponível. Lido na renderização (build da home estática) e de novo na action.
 */
export function contactFormFor(lang: Locale): ReactNode | undefined {
  const config = readContactConfig();
  if (!config) return undefined;
  return (
    <ContactForm
      lang={lang}
      token={issueToken(config.secret)}
      permalink={`${routes.home(lang)}#contato`}
      email={getProfile(lang).email}
      t={getUi(lang).sections.contact.form}
    />
  );
}
