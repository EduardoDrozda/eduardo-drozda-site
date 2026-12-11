import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';

export type ChipTone = 'default' | 'cyan' | 'magenta';

const tones: Record<ChipTone, string> = {
  default: 'border-border-subtle bg-surface-raised text-text-secondary',
  cyan: 'border-neon-cyan/40 bg-neon-cyan/8 text-neon-cyan',
  magenta: 'border-neon-magenta/40 bg-neon-magenta/8 text-neon-magenta',
};

export function Chip({ tone = 'default', children, className }: { tone?: ChipTone; children: ReactNode; className?: string }) {
  return (
    <span className={cx('type-mono-small inline-flex items-center rounded-pill border px-3 py-1.5', tones[tone], className)}>
      {children}
    </span>
  );
}

export function ChipList({ items, tone, className, label }: { items: readonly string[]; tone?: (i: number) => ChipTone; className?: string; label?: string }) {
  return (
    <ul className={cx('flex flex-wrap gap-2', className)} aria-label={label}>
      {items.map((item, i) => (
        <li key={item}>
          <Chip tone={tone?.(i) ?? 'default'}>{item}</Chip>
        </li>
      ))}
    </ul>
  );
}
