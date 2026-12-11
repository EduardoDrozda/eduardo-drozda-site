import type { Metadata } from 'next';
import Link from 'next/link';
import { fontVariables } from '@/lib/fonts';
import './globals.css';

export const metadata: Metadata = {
  title: '404 | Eduardo Drozda',
};

/** 404 para URLs que nem chegam à árvore de idiomas (ex.: arquivos inexistentes). */
export default function GlobalNotFound() {
  return (
    <html lang="pt-BR" className={fontVariables} data-scroll-behavior="smooth">
      <body>
        <main className="flex min-h-dvh flex-col items-center justify-center gap-6 px-5 text-center">
          <p className="type-mono-label text-neon-magenta">404</p>
          <h1 className="type-display-section-m md:type-display-section text-text-primary">Sinal perdido</h1>
          <p className="type-body-l text-text-secondary" lang="en">
            Signal lost: this page does not exist.
          </p>
          <p className="type-button-label flex gap-6">
            <Link href="/" className="text-neon-cyan hover:underline">
              Voltar para o início
            </Link>
            <Link href="/en" lang="en" className="text-neon-cyan hover:underline">
              Back to home
            </Link>
          </p>
        </main>
      </body>
    </html>
  );
}
