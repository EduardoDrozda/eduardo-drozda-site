import { SectionHeader } from '@/components/ui/SectionHeader';
import { getMetrics, getProfile, getUi } from '@/content';
import { cx } from '@/lib/cx';
import type { Locale } from '@/lib/i18n';
import { ProfileVideo } from './ProfileVideo';

const METRIC_TONES = [
  'text-neon-cyan text-shadow-neon-cyan',
  'text-neon-magenta text-shadow-neon-magenta',
  'text-sun-yellow text-shadow-neon-yellow',
] as const;

function CodeCard({ lang, compact }: { lang: Locale; compact?: boolean }) {
  const mission = lang === 'en' ? 'Create ideas that add value' : 'Criar ideias que agregam valor';
  const k = (s: string) => <span className="text-neon-cyan">{s}</span>;
  const str = (s: string) => <span className="text-sun-yellow">&apos;{s}&apos;</span>;
  const kw = (s: string) => <span className="text-neon-magenta">{s}</span>;
  /** `breakAfter`: quebra a linha depois de N itens (no card compacto, para não rolar na horizontal). */
  const list = (items: string[], breakAfter?: number) => (
    <>
      [
      {items.map((item, i) => (
        <span key={item}>
          {str(item)}
          {i < items.length - 1 ? (breakAfter === i + 1 ? ',\n         ' : ', ') : ''}
        </span>
      ))}
      ]
    </>
  );
  return (
    <figure className="overflow-hidden rounded-xl border border-border-subtle bg-bg-deep">
      <figcaption className="flex items-center gap-2 bg-surface-raised px-4 py-3">
        <span aria-hidden="true" className="size-2.5 rounded-pill bg-sun-pink/90" />
        <span aria-hidden="true" className="size-2.5 rounded-pill bg-sun-yellow/90" />
        <span aria-hidden="true" className="size-2.5 rounded-pill bg-neon-cyan/90" />
        <span className="type-mono-small ml-1 text-text-muted">eduardo.config.ts</span>
      </figcaption>
      <pre className={cx('overflow-x-auto px-4 py-4 text-text-secondary md:px-6 md:py-5', compact ? 'type-mono-small' : 'type-mono-body')}>
        <code>
          {kw('const')} <span className="text-text-primary">eduardo</span> = {'{'}
          {'\n  '}
          {k('role')}: {str(compact ? 'Software Engineer' : 'Senior Software Engineer')},{'\n  '}
          {k('core')}: {list(['Angular', 'React', 'Node.js', 'Java'], compact ? 2 : undefined)},{'\n  '}
          {k('ai')}: {list(compact ? ['Claude Code', 'MCP'] : ['Claude Code', 'MCP', 'Spec-Driven Dev'])},{'\n  '}
          {!compact && (
            <>
              {k('mission')}: {str(mission)},{'\n  '}
            </>
          )}
          {k('coffee')}: <span className="text-neon-purple-soft">Infinity</span>,{'\n'}
          {'}'} {kw('as const')};
        </code>
      </pre>
    </figure>
  );
}

export function About({ lang }: { lang: Locale }) {
  const profile = getProfile(lang);
  const metrics = getMetrics(lang);
  const ui = getUi(lang);
  const t = ui.sections.about;
  const [lead, ...rest] = profile.bio;

  return (
    <section id="sobre" tabIndex={-1} aria-labelledby="sobre-title" className="px-5 pt-[72px] pb-16 md:px-10 md:pt-[140px] md:pb-[120px] xl:px-20">
      <div className="mx-auto flex max-w-site flex-col gap-7 md:grid md:grid-cols-[minmax(0,360px)_minmax(0,1fr)] md:gap-x-12 md:gap-y-0 lg:grid-cols-[440px_minmax(0,1fr)] lg:gap-x-[72px]">
        {/* Coluna da identidade (desktop) */}
        <div className="contents md:flex md:flex-col md:gap-6">
          <figure className="order-2">
            <div className="rounded-[18px] bg-linear-to-b from-neon-magenta to-neon-cyan p-0.5 shadow-glow-magenta-lg">
              <div className="relative aspect-square overflow-hidden rounded-2xl bg-surface-raised">
                <ProfileVideo {...profile.photo} />
              </div>
            </div>
          </figure>

          <blockquote className="order-7 flex flex-col gap-2.5 border-l-2 border-neon-magenta pl-5">
            <p className="type-body-m text-text-primary/88">“{profile.quote.text}”</p>
            <cite className="type-mono-small not-italic text-text-muted">{profile.quote.author}</cite>
          </blockquote>
        </div>

        {/* Coluna da história (desktop) */}
        <div className="contents md:flex md:flex-col md:gap-8">
          <SectionHeader id="sobre-title" label={t.label} title={t.title} className="order-1" />

          <div className="order-3 flex flex-col gap-3.5 md:gap-4">
            <p className="type-body-m md:type-body-l text-text-primary/92">{lead}</p>
            {rest.map((p) => (
              <p key={p.slice(0, 24)} className="type-body-s md:type-body-m text-text-secondary">
                {p}
              </p>
            ))}
          </div>

          <ul className="reveal order-4 grid grid-cols-1 gap-2.5 md:grid-cols-3 md:gap-4">
            {metrics.map((m, i) => (
              <li
                key={m.id}
                className="flex h-[65px] items-center gap-4 rounded-xl border border-border-subtle bg-surface-card/85 px-4 md:h-auto md:flex-col md:items-start md:gap-2.5 md:p-5"
              >
                <span className={cx('type-display-metric-m md:type-display-metric w-24 md:w-auto md:text-[34px]', METRIC_TONES[i])}>
                  {m.value}
                </span>
                <span className="type-mono-label text-[11px] text-text-secondary md:text-xs">{m.label}</span>
              </li>
            ))}
          </ul>

          <div className="order-5">
            <div className="md:hidden">
              <CodeCard lang={lang} compact />
            </div>
            <div className="max-md:hidden">
              <CodeCard lang={lang} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
