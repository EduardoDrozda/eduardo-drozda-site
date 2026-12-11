import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { contactFormFor } from '@/components/contact/contactFormFor';
import { About } from '@/components/home/About';
import { AiSection } from '@/components/home/AiSection';
import { ContactSection } from '@/components/home/ContactSection';
import { ExperienceSection } from '@/components/home/ExperienceSection';
import { Hero } from '@/components/home/Hero';
import { StackSection } from '@/components/home/StackSection';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { JsonLd } from '@/components/seo/JsonLd';
import { ProjectsSection } from '@/components/projects/ProjectsSection';
import { isLocale } from '@/lib/i18n';
import { buildMetadata } from '@/lib/seo/metadata';
import { alternates } from '@/lib/routes';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const p = await params;
  if (!isLocale(p.lang)) return {};
  return buildMetadata(p.lang, { page: 'home' });
}

export default async function HomePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <>
      <JsonLd lang={lang} page={{ page: 'home' }} />
      <SiteHeader lang={lang} alternates={alternates({ page: 'home' })} isHome />
      <main id="conteudo" tabIndex={-1}>
        <Hero lang={lang} />
        <About lang={lang} />
        <AiSection lang={lang} />
        <StackSection lang={lang} />
        <ProjectsSection lang={lang} />
        <ExperienceSection lang={lang} />
        <ContactSection lang={lang} form={contactFormFor(lang)} />
      </main>
      <SiteFooter lang={lang} />
    </>
  );
}
