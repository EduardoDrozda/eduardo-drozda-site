import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { AnalyticsListener } from '@/components/analytics/AnalyticsListener';
import { LocaleProvider } from '@/components/i18n/LocaleProvider';
import { getUi } from '@/content';
import { tokens } from '@/tokens/tokens.generated';
import { fontVariables } from '@/lib/fonts';
import { isLocale, locales } from '@/lib/i18n';
import { REVEAL_SCRIPT } from '@/lib/reveal';
import { SITE_URL } from '@/lib/routes';
import '../globals.css';

export const dynamicParams = false;

/** Base de URLs e título padrão para páginas sem `generateMetadata` (ex.: 404 localizada). */
export const metadata: Metadata = { metadataBase: new URL(SITE_URL), title: 'Eduardo Drozda' };

export const viewport: Viewport = {
  themeColor: tokens.color['bg-void'],
  colorScheme: 'dark',
};

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function RootLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <html lang={lang} className={fontVariables} data-scroll-behavior="smooth">
      <body>
        <a
          href="#conteudo"
          className="type-button-label sr-only z-50 rounded-sm bg-neon-cyan px-4 py-3 text-bg-void focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          {getUi(lang).skipToContent}
        </a>
        <LocaleProvider lang={lang}>{children}</LocaleProvider>
        <AnalyticsListener />
        {/* Fade das seções ao entrar na tela (ver lib/reveal.ts). */}
        <script dangerouslySetInnerHTML={{ __html: REVEAL_SCRIPT }} />
        {/* Sem cookies; só na Vercel (fora dela o script /_vercel/* não existe e geraria 404). */}
        {process.env.VERCEL && (
          <>
            <Analytics />
            <SpeedInsights />
          </>
        )}
      </body>
    </html>
  );
}
