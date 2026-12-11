'use client';

import Link from 'next/link';
import type { ComponentProps } from 'react';
import { rememberMenuOpen, rememberSection } from '@/lib/lang-scroll';

/**
 * Link de troca de idioma: navega sem voltar ao topo e guarda a seção atual para reposicionar.
 * Se a troca for feita pelo menu mobile, o menu continua aberto na página do outro idioma.
 */
export function LanguageLink({ onClick, href, ...props }: ComponentProps<typeof Link> & { href: string }) {
  return (
    <Link
      {...props}
      href={href}
      scroll={false}
      onClick={(event) => {
        onClick?.(event);
        rememberSection(href);
        if (event.currentTarget.closest('.menu-panel')) rememberMenuOpen();
      }}
    />
  );
}
