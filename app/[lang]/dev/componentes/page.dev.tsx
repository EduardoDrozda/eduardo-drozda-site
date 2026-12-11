import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import { ProjectCover } from '@/components/projects/ProjectMedia';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { SectionHeader } from '@/components/ui/SectionHeader';

export const metadata: Metadata = { robots: { index: false, follow: false } };

/** Catálogo interno para comparar com o frame "V2 / Componentes base" do Figma. Só existe em desenvolvimento. */
export default function ComponentCatalog() {
  return (
    <main id="conteudo" className="mx-auto flex max-w-site flex-col gap-12 px-5 py-16">
      <SectionHeader label="V2 // Componentes" title="Catálogo de componentes" description="Comparar com o frame de componentes do Figma." />
      <section className="flex flex-wrap gap-4">
        <Button variant="primary">
          Ver projetos <ArrowRight aria-hidden="true" className="size-4" />
        </Button>
        <Button variant="secondary">Baixar CV</Button>
        <Button variant="ghost">GitHub</Button>
      </section>
      <section className="flex flex-wrap gap-3">
        <Chip>Angular</Chip>
        <Chip tone="cyan">Angular</Chip>
        <Chip tone="magenta">Angular</Chip>
      </section>
      <section className="grid gap-4 md:grid-cols-3">
        {['type-display-section', 'type-display-card', 'type-heading-l', 'type-heading-m', 'type-body-l', 'type-body-m', 'type-body-s', 'type-mono-label', 'type-mono-body'].map((c) => (
          <p key={c} className={`${c} text-text-primary`}>
            {c}
          </p>
        ))}
      </section>
      <ProjectCover className="h-60 w-full rounded-2xl" />
    </main>
  );
}
