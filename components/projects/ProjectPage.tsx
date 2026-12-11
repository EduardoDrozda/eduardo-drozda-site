import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { ButtonLink } from '@/components/ui/Button';
import { Chip, ChipList } from '@/components/ui/Chip';
import { getProjects, getUi } from '@/content';
import type { Locale } from '@/lib/i18n';
import { routes } from '@/lib/routes';
import { clientBadge } from './clientBadge';
import { ProjectMedia } from './ProjectMedia';

export function ProjectPage({ lang, slug }: { lang: Locale; slug: string }) {
  const projects = getProjects(lang);
  const index = projects.findIndex((p) => p.slug === slug);
  const project = projects[index];
  if (!project) return null;
  const prev = projects[(index - 1 + projects.length) % projects.length]!;
  const next = projects[(index + 1) % projects.length]!;
  const ui = getUi(lang);
  const projectsHref = routes.home(lang, 'projetos');

  return (
    <article className="px-5 pt-[108px] pb-16 md:px-10 md:pt-[148px] md:pb-[120px] xl:px-20">
      <div className="mx-auto flex max-w-site flex-col gap-8 md:gap-12">
        <nav aria-label="Breadcrumb" className="type-mono-small text-text-muted">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href={routes.home(lang)} className="hover:text-text-primary">
                {ui.nav.home}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href={projectsHref} className="hover:text-text-primary">
                {ui.nav.projects}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-text-secondary">
              {project.title}
            </li>
          </ol>
        </nav>

        <header className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            <Chip tone="magenta">{project.highlightTag}</Chip>
            {project.client && <Chip tone="cyan">{clientBadge(project, lang)}</Chip>}
          </div>
          <h1 className="type-display-section-m md:type-display-section uppercase text-text-primary">{project.title}</h1>
          <p className="type-heading-m md:type-heading-l text-neon-cyan">{project.tagline}</p>
        </header>

        <div className="mx-auto w-full max-w-[960px] overflow-hidden rounded-2xl border border-border-subtle shadow-glow-magenta-lg">
          <ProjectMedia project={project} priority sizes="(min-width: 1040px) 960px, 100vw" />
        </div>

        <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_380px] md:gap-12">
          <div className="flex flex-col gap-6">
            <p className="type-body-m md:type-body-l text-text-secondary">{project.description}</p>
            <section aria-labelledby="features-title" className="flex flex-col gap-3">
              <h2 id="features-title" className="type-mono-label text-text-muted">
                {ui.project.features}
              </h2>
              <ul className="flex flex-col gap-2.5">
                {project.features.map((f) => (
                  <li key={f} className="type-body-m flex gap-2.5 text-text-primary">
                    <span aria-hidden="true" className="text-neon-magenta">
                      ▸
                    </span>
                    {f}
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <aside className="flex flex-col gap-5 self-start rounded-2xl border border-border-subtle bg-surface-card/85 p-6">
            <section aria-labelledby="role-title" className="flex flex-col gap-2">
              <h2 id="role-title" className="type-mono-label text-text-muted">
                {ui.project.role}
              </h2>
              <p className="type-body-m text-text-primary">{project.role}</p>
            </section>
            <section aria-labelledby="stack-title" className="flex flex-col gap-3">
              <h2 id="stack-title" className="type-mono-label text-text-muted">
                {ui.project.stack}
              </h2>
              <ChipList items={project.stack} />
            </section>
            {project.url ? (
              <ButtonLink href={project.url} external variant="primary" className="w-full" data-track="project_live_open">
                {ui.actions.visitProject} <ArrowUpRight aria-hidden="true" className="size-4" />
                <span className="sr-only">{ui.actions.newTab}</span>
              </ButtonLink>
            ) : (
              <p className="type-mono-small text-text-muted">{ui.project.noPublicUrl}</p>
            )}
          </aside>
        </div>

        <nav aria-label={ui.nav.projects} className="flex flex-col gap-4 border-t border-border-subtle pt-8 md:flex-row md:items-center md:justify-between">
          <Link href={projectsHref} className="type-button-label inline-flex min-h-11 items-center gap-2 text-neon-cyan hover:underline">
            <ArrowLeft aria-hidden="true" className="size-4" /> {ui.actions.backToProjects}
          </Link>
          <div className="flex flex-col gap-3 md:flex-row md:gap-6">
            <Link href={routes.project(lang, prev.slug)} rel="prev" className="type-body-s inline-flex min-h-11 items-center gap-2 text-text-secondary hover:text-text-primary">
              <ArrowLeft aria-hidden="true" className="size-4" />
              <span>
                <span className="type-mono-label block text-text-muted">{ui.actions.previousProject}</span>
                {prev.title}
              </span>
            </Link>
            <Link href={routes.project(lang, next.slug)} rel="next" className="type-body-s inline-flex min-h-11 items-center gap-2 text-right text-text-secondary hover:text-text-primary">
              <span>
                <span className="type-mono-label block text-text-muted">{ui.actions.nextProject}</span>
                {next.title}
              </span>
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </nav>
      </div>
    </article>
  );
}
