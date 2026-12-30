import { ArrowRight } from 'lucide-react';
import { Fragment, type CSSProperties } from 'react';
import Link from 'next/link';
import { ChipList } from '@/components/ui/Chip';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { getCertifications, getEducation, getExperiences, getUi } from '@/content';
import { cx } from '@/lib/cx';
import '@/components/ui/vhs.css';
import type { Locale } from '@/lib/i18n';
import { routes } from '@/lib/routes';
import { TimelineDetails } from './TimelineDetails';

const DETAILED_ON_MOBILE = 3;

/** Tecnologias centrais ganham destaque ciano na linha de stack: as desta lista, mais as famílias Angular e .NET. */
const CORE_STACK = new Set(['Node.js', 'NestJS', 'Express', 'TypeScript', 'C#']);
const isCoreStack = (item: string) => CORE_STACK.has(item) || /^Angular\b/.test(item) || item.includes('.NET');

export function ExperienceSection({ lang }: { lang: Locale }) {
  const experiences = getExperiences(lang);
  const education = getEducation(lang);
  const ui = getUi(lang);
  const t = ui.sections.experience;

  return (
    <section
      id="experiencia"
      tabIndex={-1}
      aria-labelledby="experiencia-title"
      className="bg-linear-to-b from-bg-void to-bg-deep px-5 pt-[72px] pb-16 md:px-10 md:pt-[140px] md:pb-[100px] xl:px-20"
    >
      <div className="mx-auto flex max-w-site flex-col gap-6 md:gap-12">
        <SectionHeader id="experiencia-title" label={t.label} title={t.title} description={t.description} />

        <TimelineDetails showLabel={ui.actions.showAllDetails} hideLabel={ui.actions.hideDetails}>
          <ol id="timeline-list" className="relative flex flex-col gap-3 md:gap-4">
            <span
              aria-hidden="true"
              className="absolute top-[22px] bottom-6 left-1.5 w-0.5 bg-linear-to-b from-neon-magenta via-neon-purple to-neon-cyan/15 md:top-1.5 md:left-[211px]"
            />
            {experiences.map((exp, i) => {
              const company = [exp.company, ...exp.clients].join(' · ');
              const optional = i >= DETAILED_ON_MOBILE;
              return (
                <li
                  key={exp.id}
                  // Glitch VHS da empresa e do período, cada item num ponto diferente do ciclo de 6 s.
                  style={{ '--vhs-delay': `${-i * 1700}ms` } as CSSProperties}
                  className="grid grid-cols-[14px_minmax(0,1fr)] gap-3.5 md:grid-cols-[180px_16px_minmax(0,1fr)] md:gap-6"
                >
                  <p className="flex flex-col items-end gap-1 pt-0.5 text-right max-md:hidden">
                    <span className="vhs-text type-mono-label inline-block text-neon-cyan" data-text={exp.period}>
                      <time dateTime={exp.start}>{exp.period.split(' – ')[0]}</time> – <time dateTime={exp.end}>{exp.period.split(' – ')[1]}</time>
                    </span>
                    <span className="type-mono-small text-text-muted">{exp.duration}</span>
                  </p>
                  <span aria-hidden="true" className="relative z-10 mt-[22px] size-3.5 rounded-pill border-2 border-neon-cyan bg-bg-void shadow-glow-cyan-sm md:mt-0.5 md:size-4" />
                  <article className="flex flex-col gap-2.5 rounded-xl border border-border-subtle bg-surface-card/85 p-[18px] md:gap-2.5 md:rounded-lg md:px-6 md:py-[22px]">
                    <p className="flex flex-col gap-1 md:hidden">
                      <span className="vhs-text type-mono-label inline-block text-neon-cyan" data-text={exp.period}>
                        <time dateTime={exp.start}>{exp.period.split(' – ')[0]}</time> – <time dateTime={exp.end}>{exp.period.split(' – ')[1]}</time>
                      </span>
                      <span className="type-mono-small text-text-muted">{exp.duration}</span>
                    </p>
                    <p className="type-mono-label text-neon-magenta">
                      <span className="vhs-text inline-block" data-text={company}>
                        {company}
                      </span>
                    </p>
                    <h3 className="type-heading-m text-text-primary">{exp.role}</h3>
                    <p className="type-body-s md:type-body-m text-text-primary/90">{exp.context}</p>
                    <ul
                      className={cx(
                        'flex flex-col gap-1.5',
                        optional && 'max-md:hidden max-md:group-data-[expanded=true]/timeline:flex',
                      )}
                    >
                      {exp.highlights.map((h) => (
                        <li key={h.slice(0, 32)} className="type-body-s flex gap-2 text-text-secondary">
                          <span aria-hidden="true" className="text-neon-magenta">
                            •
                          </span>
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="type-mono-small text-text-muted">
                      {exp.stack.map((item, j) => (
                        <Fragment key={item}>
                          {j > 0 && ' · '}
                          <span className={isCoreStack(item) ? 'text-neon-cyan' : undefined}>{item}</span>
                        </Fragment>
                      ))}
                    </p>
                  </article>
                </li>
              );
            })}
          </ol>
        </TimelineDetails>

        <div className="reveal grid gap-4 md:grid-cols-[180px_16px_minmax(0,1fr)] md:gap-x-6 md:gap-y-5">
          <h3 className="type-mono-label pt-4 text-text-muted md:text-right">{t.education}</h3>
          <span className="max-md:hidden" />
          <ul className="flex flex-col gap-2.5">
            {education.map((ed) => (
              <li key={ed.id} className="flex flex-col gap-1 rounded-lg border border-neon-purple/35 bg-neon-purple/8 px-4 py-4 md:flex-row md:items-center md:gap-4 md:px-6">
                <span className="type-heading-m text-text-primary">{ed.degree}</span>
                <span className="type-mono-small text-text-secondary">
                  {ed.institution} · {ed.inProgress ? t.inProgress : `${ed.start}–${ed.end}`}
                </span>
              </li>
            ))}
          </ul>

          <h3 className="type-mono-label pt-2 text-text-muted md:text-right">{t.certifications}</h3>
          <span className="max-md:hidden" />
          <ChipList items={getCertifications()} />

          <span className="max-md:hidden" />
          <span className="max-md:hidden" />
          <Link href={routes.cv(lang)} className="type-button-label inline-flex min-h-11 items-center gap-2 text-neon-cyan hover:underline">
            {ui.actions.viewFullCv} <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
