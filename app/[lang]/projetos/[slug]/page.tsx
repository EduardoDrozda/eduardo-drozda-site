import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { JsonLd } from '@/components/seo/JsonLd';
import { ProjectPage } from '@/components/projects/ProjectPage';
import { projectSlugs } from '@/content';
import { isLocale } from '@/lib/i18n';
import { buildMetadata } from '@/lib/seo/metadata';
import { alternates } from '@/lib/routes';

export const dynamicParams = false;

export function generateStaticParams() {
  return projectSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }): Promise<Metadata> {
  const p = await params;
  if (!isLocale(p.lang)) return {};
  return buildMetadata(p.lang, { page: 'project', slug: p.slug });
}

export default async function Page({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  if (!isLocale(lang) || !projectSlugs().includes(slug)) notFound();
  return (
    <>
      <JsonLd lang={lang} page={{ page: 'project', slug }} />
      <SiteHeader lang={lang} alternates={alternates({ page: 'project', slug })} />
      <main id="conteudo" tabIndex={-1}>
        <ProjectPage lang={lang} slug={slug} />
      </main>
      <SiteFooter lang={lang} />
    </>
  );
}
