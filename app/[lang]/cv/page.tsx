import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ResumePage } from '@/components/cv/ResumePage';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { JsonLd } from '@/components/seo/JsonLd';
import { isLocale } from '@/lib/i18n';
import { buildMetadata } from '@/lib/seo/metadata';
import { alternates } from '@/lib/routes';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const p = await params;
  if (!isLocale(p.lang)) return {};
  return buildMetadata(p.lang, { page: 'cv' });
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <>
      <JsonLd lang={lang} page={{ page: 'cv' }} />
      <SiteHeader lang={lang} alternates={alternates({ page: 'cv' })} />
      <main id="conteudo" tabIndex={-1}>
        <ResumePage lang={lang} />
      </main>
      <SiteFooter lang={lang} />
    </>
  );
}
