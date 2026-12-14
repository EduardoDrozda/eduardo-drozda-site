import { ChipList } from '@/components/ui/Chip';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { getSkillCategories, getUi } from '@/content';
import { cx } from '@/lib/cx';
import type { Locale } from '@/lib/i18n';
import { CollapsedSummary, MobileCollapsible } from './MobileCollapsible';

const TONE: Record<string, { glyph: string; border: string }> = {
  cyan: { glyph: 'border-neon-cyan/50 bg-neon-cyan/10 text-neon-cyan shadow-glow-cyan-md', border: 'max-md:border-neon-cyan/50' },
  magenta: { glyph: 'border-neon-magenta/50 bg-neon-magenta/10 text-neon-magenta shadow-glow-magenta-sm', border: 'max-md:border-neon-magenta/50' },
  yellow: { glyph: 'border-sun-yellow/50 bg-sun-yellow/10 text-sun-yellow shadow-glow-yellow-md', border: 'max-md:border-sun-yellow/50' },
  purple: { glyph: 'border-neon-purple/50 bg-neon-purple/10 text-neon-purple-soft shadow-glow-purple-lg', border: 'max-md:border-neon-purple/50' },
  orange: { glyph: 'border-sun-orange/50 bg-sun-orange/10 text-sun-orange', border: 'max-md:border-sun-orange/50' },
};

export function StackSection({ lang }: { lang: Locale }) {
  const categories = getSkillCategories(lang);
  const t = getUi(lang).sections.stack;

  return (
    <section id="stack" tabIndex={-1} aria-labelledby="stack-title" className="px-5 pt-[72px] pb-16 md:px-10 md:pt-[140px] md:pb-[120px] xl:px-20">
      <div className="mx-auto flex max-w-site flex-col gap-6 md:gap-12">
        <SectionHeader id="stack-title" label={t.label} title={t.title} description={t.description} />
        <ul className="reveal grid gap-2.5 md:grid-cols-2 md:gap-4 lg:grid-cols-3">
          {categories.map((cat, i) => {
            const tone = TONE[cat.tone]!;
            const extra = cat.items.length - 2;
            return (
              <li key={cat.id}>
                <MobileCollapsible
                  defaultOpen={i === 0}
                  toggleLabel={cat.name}
                  className="flex h-full flex-col rounded-xl border border-border-subtle bg-surface-card/85 p-3.5 md:rounded-2xl md:p-7"
                  activeClassName={tone.border}
                  header={
                    <>
                      <span
                        aria-hidden="true"
                        className={cx('type-mono-label flex size-10 shrink-0 items-center justify-center rounded-[9px] border text-[10px] tracking-[1px] md:size-12 md:rounded-md', tone.glyph)}
                      >
                        {cat.code}
                      </span>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <h3 className="type-heading-m text-text-primary">{cat.name}</h3>
                        <CollapsedSummary>
                          {/* Uma linha só: os nomes ganham reticências, o "+N" fica sempre visível */}
                          <p className="type-mono-small flex pt-0.5 text-text-muted">
                            <span className="truncate">{cat.items.slice(0, 2).join(' · ')}</span>
                            {extra > 0 && <span className="shrink-0 whitespace-pre">{` +${extra}`}</span>}
                          </p>
                        </CollapsedSummary>
                      </div>
                      {cat.core && (
                        <span className="type-mono-small shrink-0 rounded-pill border border-neon-magenta/40 bg-neon-magenta/8 px-3 py-1.5 text-neon-magenta">
                          {t.core}
                        </span>
                      )}
                    </>
                  }
                >
                  <div className="flex flex-col gap-3.5 pt-3.5 md:gap-4 md:pt-4">
                    <p className="type-body-s text-text-secondary">{cat.description}</p>
                    <ChipList items={cat.items} tone={(j) => (cat.core && j === 0 ? 'cyan' : 'default')} />
                  </div>
                </MobileCollapsible>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
