import { cx } from '@/lib/cx';

interface Props {
  label: string;
  title: string;
  description?: string;
  /** Nível do título (h2 nas seções da home). */
  as?: 'h1' | 'h2';
  id?: string;
  className?: string;
}

/** Cabeçalho padrão das seções: barra neon + rótulo mono, título em VCR OSD Mono e descrição opcional. */
export function SectionHeader({ label, title, description, as: Heading = 'h2', id, className }: Props) {
  return (
    <header className={cx('reveal flex flex-col gap-3 md:gap-4', className)}>
      <p className="flex items-center gap-2.5 md:gap-3">
        <span aria-hidden="true" className="h-0.5 w-6 bg-neon-magenta shadow-glow-magenta-sm md:w-8" />
        <span className="type-mono-label text-neon-cyan">{label}</span>
      </p>
      <Heading id={id} className="type-display-section-m md:type-display-section uppercase text-text-primary">
        {title}
      </Heading>
      {description && (
        <p className="type-body-m md:type-body-l max-w-[760px] text-text-secondary">{description}</p>
      )}
    </header>
  );
}
