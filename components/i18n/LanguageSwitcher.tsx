import { cx } from '@/lib/cx';
import type { Locale } from '@/lib/i18n';
import { LanguageLink } from './LanguageLink';

const LABELS: Record<Locale, { short: string; name: string }> = {
  'pt-BR': { short: 'PT', name: 'Português' },
  en: { short: 'EN', name: 'English' },
};

interface Props {
  current: Locale;
  /** URL equivalente da página atual em cada idioma (vem de `alternates()`). */
  hrefs: Record<Locale, string>;
  label: string;
  /** `inline` = "PT / EN" (barra); `segmented` = controle segmentado (menu mobile). */
  variant?: 'inline' | 'segmented';
  className?: string;
}

/** Troca de idioma: links para a mesma página no outro idioma (funcionam sem JS; com JS mantêm a seção). */
export function LanguageSwitcher({ current, hrefs, label, variant = 'inline', className }: Props) {
  const locales = Object.keys(hrefs) as Locale[];

  if (variant === 'segmented') {
    return (
      <nav
        aria-label={label}
        className={cx('type-mono-label flex w-fit gap-1 rounded-md border border-border-subtle bg-surface-card p-1', className)}
      >
        {locales.map((lang) => {
          const active = lang === current;
          return (
            <LanguageLink
              key={lang}
              href={hrefs[lang]}
              hrefLang={lang}
              lang={lang}
              aria-current={active ? 'true' : undefined}
              data-track={active ? undefined : 'lang_switch'}
              prefetch={active ? false : undefined}
              className={cx(
                'flex h-11 w-[72px] items-center justify-center rounded-[7px]',
                active ? 'border border-neon-cyan/60 bg-neon-cyan/12 text-neon-cyan' : 'text-text-muted',
              )}
            >
              {LABELS[lang].short}
              <span className="sr-only"> ({LABELS[lang].name})</span>
            </LanguageLink>
          );
        })}
      </nav>
    );
  }

  return (
    <nav aria-label={label} className={cx('type-mono-label flex items-center gap-2', className)}>
      {locales.map((lang, i) => {
        const active = lang === current;
        return (
          <span key={lang} className="flex items-center gap-2">
            {i > 0 && (
              <span aria-hidden="true" className="text-text-muted">
                /
              </span>
            )}
            <LanguageLink
              href={hrefs[lang]}
              hrefLang={lang}
              lang={lang}
              aria-current={active ? 'true' : undefined}
              data-track={active ? undefined : 'lang_switch'}
              prefetch={active ? false : undefined}
              className={cx(
                'inline-flex min-h-11 items-center',
                active ? 'text-neon-cyan' : 'text-text-muted transition-colors hover:text-text-primary',
              )}
            >
              {LABELS[lang].short}
              <span className="sr-only"> ({LABELS[lang].name})</span>
            </LanguageLink>
          </span>
        );
      })}
    </nav>
  );
}
