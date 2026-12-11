'use client';

import Link from 'next/link';
import type { ComponentProps } from 'react';
import { rememberSection } from '@/lib/lang-scroll';

/** Link de troca de idioma: navega sem voltar ao topo e guarda a seção atual para reposicionar. */
export function LanguageLink({ onClick, href, ...props }: ComponentProps<typeof Link> & { href: string }) {
  return (
    <Link
      {...props}
      href={href}
      scroll={false}
      onClick={(event) => {
        onClick?.(event);
        rememberSection(href);
      }}
    />
  );
}
