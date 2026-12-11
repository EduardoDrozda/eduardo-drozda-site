import { GraduationCap } from 'lucide-react';
import { Fragment } from 'react';
import { GridFloor } from '@/components/scene/GridFloor';
import { Chip } from '@/components/ui/Chip';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { getAi, getUi } from '@/content';
import type { Locale } from '@/lib/i18n';
import { CarouselIndicator } from './CarouselIndicator';

function TerminalLine({ line }: { line: string }) {
  if (!line) return <>{'\n'}</>;
  const parts = line.split(/("[^"]*"|✓|\$|openspec propose|claude|pronto para PR|ready for PR)/g).filter(Boolean);
  return (
    <>
      {parts.map((part, i) => {
        let cls = '';
        if (part === '$') cls = 'text-neon-magenta';
        else if (part === '✓' || part === 'pronto para PR' || part === 'ready for PR') cls = 'text-neon-cyan';
        else if (part.startsWith('"')) cls = 'text-sun-yellow';
        else if (part === 'claude' || part === 'openspec propose') cls = 'text-text-primary';
        return (
          <span key={i} className={cls || undefined}>
            {part}
          </span>
        );
      })}
      {'\n'}
    </>
  );
}

export function AiSection({ lang }: { lang: Locale }) {
  const ai = getAi(lang);
  const t = getUi(lang).sections.ai;
  const swipe = lang === 'en' ? 'swipe →' : 'deslize →';

  return (
    <section
      id="ia"
      tabIndex={-1}
      aria-labelledby="ia-title"
      className="relative overflow-clip bg-linear-to-b from-bg-void via-bg-deep to-bg-void py-[72px] md:py-[140px]"
    >
      <div aria-hidden="true" className="absolute -top-10 right-0 h-[560px] w-[820px] rounded-full bg-radial from-neon-magenta/18 to-transparent to-70%" />
      <GridFloor className="absolute inset-x-0 bottom-0 h-[220px] w-full opacity-12 md:h-[300px]" />

      <div className="relative mx-auto flex max-w-[1440px] flex-col gap-7 md:gap-14 md:px-10 xl:px-20">
        <SectionHeader id="ia-title" label={t.label} title={t.title} description={t.description} className="px-5 md:px-0" />

        <div className="flex flex-col gap-7 md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] md:gap-8">
          <div className="flex flex-col gap-4 px-5 md:gap-5 md:px-0">
            <figure className="overflow-hidden rounded-xl border border-neon-cyan/35 bg-bg-void/92 shadow-glow-cyan-lg">
              <figcaption className="flex items-center gap-2 bg-surface-raised px-4 py-3">
                <span aria-hidden="true" className="size-2.5 rounded-pill bg-sun-pink/90" />
                <span aria-hidden="true" className="size-2.5 rounded-pill bg-sun-yellow/90" />
                <span aria-hidden="true" className="size-2.5 rounded-pill bg-neon-cyan/90" />
                <span className="type-mono-small ml-1 text-text-muted">{ai.terminal.title}</span>
              </figcaption>
              <pre className="type-mono-small md:type-mono-body overflow-x-auto px-4 py-4 leading-[1.65] text-text-secondary md:px-6 md:py-5">
                <code>
                  {ai.terminal.lines.split('\n').map((line, i) => (
                    <TerminalLine key={i} line={line} />
                  ))}
                  <span className="text-neon-magenta">$</span> <span aria-hidden="true" className="text-neon-cyan">▍</span>
                </code>
              </pre>
            </figure>

            <div className="flex flex-col gap-3">
              <p className="type-mono-label text-text-muted">{t.pipeline}</p>
              <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-2">
                {ai.pipeline.map((step, i) => (
                  <Fragment key={step.id}>
                    <li>
                      <Chip tone={step.human === true ? 'magenta' : step.human === false ? 'cyan' : 'default'}>
                        {step.label}
                        {step.human !== null && <span className="sr-only"> ({step.human ? t.legendHuman : t.legendAgent})</span>}
                      </Chip>
                    </li>
                    {i < ai.pipeline.length - 1 && (
                      <li aria-hidden="true" className="type-mono-small text-text-muted">
                        →
                      </li>
                    )}
                  </Fragment>
                ))}
              </ol>
            </div>

            <p className="type-body-s flex items-start gap-2.5 rounded-lg border border-neon-purple/35 bg-neon-purple/8 px-4 py-3 text-text-primary">
              <GraduationCap aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-neon-purple-soft" />
              {t.postgrad}
            </p>
          </div>

          <div className="flex flex-col gap-4">
            <ul
              id="ai-capabilities"
              aria-label={t.carouselLabel}
              tabIndex={0}
              className="reveal flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-1 md:grid md:grid-cols-2 md:gap-4 md:overflow-visible md:px-0"
            >
              {ai.capabilities.map((cap) => (
                <li
                  key={cap.id}
                  className="flex w-[286px] shrink-0 snap-start flex-col gap-2.5 rounded-lg border border-border-subtle bg-surface-card/85 p-6 transition-[border-color,box-shadow,transform] duration-(--duration-ui-slow) ease-standard hover:border-neon-magenta/80 hover:shadow-glow-magenta-lg md:w-auto md:hover:-translate-y-1 motion-reduce:md:hover:translate-y-0"
                >
                  <p className="flex items-center gap-2.5">
                    <span className="type-mono-label text-neon-magenta">{cap.index}</span>
                    <span aria-hidden="true" className="h-px w-6 bg-neon-magenta/60" />
                  </p>
                  <h3 className="type-heading-m text-text-primary">{cap.title}</h3>
                  <p className="type-body-s text-text-secondary">{cap.body}</p>
                  <p className="type-mono-small mt-auto text-neon-cyan">{cap.tools}</p>
                </li>
              ))}
            </ul>
            <div className="px-5">
              <CarouselIndicator targetId="ai-capabilities" total={ai.capabilities.length} hint={swipe} />
            </div>
          </div>
        </div>

        <ul className="reveal grid gap-2.5 px-5 md:grid-cols-3 md:gap-4 md:px-0">
          {ai.principles.map((p) => (
            <li key={p.id} className="flex flex-col gap-1.5 rounded-md border border-neon-purple/30 bg-neon-purple/8 px-4 py-3.5 md:px-5 md:py-[18px]">
              <h3 className="type-mono-label text-text-primary">{p.title}</h3>
              <p className="type-body-s text-text-secondary">{p.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
