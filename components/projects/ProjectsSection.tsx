import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Chip, ChipList } from '@/components/ui/Chip';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { getCareerHighlights, getProjects, getUi } from '@/content';
import { cx } from '@/lib/cx';
import type { Locale } from '@/lib/i18n';
import { routes } from '@/lib/routes';
import { clientBadge } from './clientBadge';
import { cardSizes, ProjectMedia } from './ProjectMedia';

const HIGHLIGHT_TONES: Record<string, string> = {
  yellow: 'text-sun-yellow text-shadow-neon-yellow',
  cyan: 'text-neon-cyan text-shadow-neon-cyan',
  magenta: 'text-neon-magenta text-shadow-neon-magenta',
};

export function ProjectsSection({ lang }: { lang: Locale }) {
  const projects = getProjects(lang);
  const highlights = getCareerHighlights(lang);
  const ui = getUi(lang);
  const t = ui.sections.projects;
  const [featured, ...others] = projects;
  if (!featured) return null;

  return (
    <section
      id="projetos"
      tabIndex={-1}
      aria-labelledby="projetos-title"
      className="px-5 pt-[72px] pb-16 md:px-10 md:pt-[120px] md:pb-[100px] xl:px-20"
    >
      <div className="mx-auto flex max-w-site flex-col gap-6 md:gap-12">
        <SectionHeader
          id="projetos-title"
          label={t.label}
          title={t.title}
          description={t.description}
        />

        {/* Destaque (o fade fica no invólucro para não brigar com o hover, que também usa transform) */}
        <div className="reveal">
          <article className="grid overflow-hidden rounded-2xl border border-neon-magenta/45 bg-surface-card/85 shadow-glow-magenta-lg transition-[border-color,box-shadow,transform] duration-(--duration-ui-slow) ease-standard hover:border-neon-magenta md:hover:-translate-y-1 motion-reduce:md:hover:translate-y-0 md:rounded-[20px] lg:grid-cols-[minmax(0,704px)_minmax(0,1fr)]">
            {/* No desktop o texto é mais alto que o screenshot: a janela flutua centralizada na coluna, sem cortar a imagem. */}
            <div className="lg:flex lg:items-center lg:p-8">
              <ProjectMedia
                project={featured}
                sizes="(min-width: 1024px) 640px, 100vw"
                className="w-full lg:overflow-hidden lg:rounded-xl lg:border lg:border-border-subtle lg:shadow-glow-purple-lg"
              />
            </div>
            <div className="flex flex-col gap-3 p-5 md:gap-4 md:p-10">
              <div className="flex flex-wrap gap-2">
                <Chip tone="magenta">{featured.highlightTag}</Chip>
                {featured.client && <Chip tone="cyan">{clientBadge(featured, lang)}</Chip>}
              </div>
              <h3 className="type-display-card md:type-display-section uppercase text-text-primary">
                {featured.title}
              </h3>
              <p className="type-body-m md:type-heading-m text-neon-cyan">{featured.tagline}</p>
              <p className="type-body-s md:type-body-m text-text-secondary">
                {featured.description}
              </p>
              <ul className="flex flex-col gap-1.5 md:gap-2.5">
                {featured.features.map((f) => (
                  <li key={f} className="type-body-s flex gap-2.5 text-text-primary">
                    <span aria-hidden="true" className="type-mono-small text-neon-magenta">
                      ▸
                    </span>
                    {f}
                  </li>
                ))}
              </ul>
              <ChipList items={featured.stack} label={ui.project.stack} />
              <Link
                href={routes.project(lang, featured.slug)}
                aria-label={`${ui.actions.viewProject}: ${featured.title}`}
                className="type-button-label mt-1 inline-flex min-h-11 items-center gap-2 text-neon-cyan hover:underline"
              >
                {ui.actions.viewProject}
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          </article>
        </div>

        {/* Demais projetos */}
        <ul className="reveal grid gap-4 md:grid-cols-2">
          {others.map((p) => (
            <li key={p.slug}>
              <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-border-subtle bg-surface-card/85 transition-[border-color,box-shadow,transform] duration-(--duration-ui-slow) ease-standard hover:border-neon-magenta/80 hover:shadow-glow-magenta-lg md:hover:-translate-y-1 motion-reduce:md:hover:translate-y-0 md:rounded-[18px]">
                <ProjectMedia project={p} uniform sizes={cardSizes(p.image, 632)} />
                <div className="flex flex-1 flex-col gap-3 p-5 md:gap-3.5 md:p-7">
                  <ul className="flex flex-wrap gap-2">
                    <li>
                      <Chip tone="magenta">{p.highlightTag}</Chip>
                    </li>
                    {p.client && (
                      <li>
                        <Chip tone="cyan">{clientBadge(p, lang)}</Chip>
                      </li>
                    )}
                    {p.stack.slice(0, 3).map((s) => (
                      <li key={s}>
                        <Chip>{s}</Chip>
                      </li>
                    ))}
                  </ul>
                  <h3 className="type-display-card uppercase text-text-primary">{p.title}</h3>
                  <p className="type-body-s md:type-body-m text-text-secondary">{p.description}</p>
                  <Link
                    href={routes.project(lang, p.slug)}
                    aria-label={`${ui.actions.viewProject}: ${p.title}`}
                    className="type-button-label mt-auto inline-flex min-h-11 items-center gap-2 text-neon-cyan hover:underline"
                  >
                    {ui.actions.viewProject}
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </Link>
                </div>
              </article>
            </li>
          ))}
        </ul>

        {/* Destaques de carreira */}
        <div className="flex flex-col gap-4 md:gap-6">
          <h3 className="type-mono-label flex items-center gap-2.5 text-text-secondary">
            <span aria-hidden="true" className="h-px w-5 bg-neon-cyan/60 md:w-6" />
            {t.highlights}
          </h3>
          <ul className="reveal grid gap-2.5 md:grid-cols-3 md:gap-4">
            {highlights.map((h) => (
              <li
                key={h.id}
                className="flex items-center gap-4 rounded-xl border border-border-subtle bg-surface-card/85 p-4 transition-[border-color,box-shadow,transform] duration-(--duration-ui-slow) ease-standard hover:border-neon-magenta/80 hover:shadow-glow-magenta-lg md:hover:-translate-y-1 motion-reduce:md:hover:translate-y-0 md:flex-col md:items-start md:gap-3 md:rounded-2xl md:p-7"
              >
                <span
                  className={cx(
                    'type-display-metric-m md:type-display-metric min-w-[104px] shrink-0 whitespace-nowrap',
                    HIGHLIGHT_TONES[h.tone],
                  )}
                >
                  {h.metric}
                </span>
                <div className="flex flex-col gap-1 md:gap-3">
                  <p className="type-mono-label text-[10px] text-text-muted md:text-xs">
                    {h.company}
                  </p>
                  <p className="type-heading-m text-text-primary">{h.title}</p>
                  <p className="type-body-s text-text-secondary">{h.text}</p>
                  <ChipList items={h.stack} className="max-md:hidden" />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
