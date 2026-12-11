'use client';

import { Minus, Plus } from 'lucide-react';
import { useId, useState, type ReactNode } from 'react';
import { cx } from '@/lib/cx';

interface Props {
  header: ReactNode;
  /** Linha de resumo mostrada só quando colapsado no mobile. */
  summary: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  toggleLabel: string;
  className?: string;
  activeClassName?: string;
}

/**
 * Card que vira acordeão abaixo de 768px. O conteúdo está sempre no HTML;
 * o estado colapsado só tem efeito no mobile (via CSS), então não há divergência de hidratação.
 */
export function MobileCollapsible({ header, summary, children, defaultOpen = false, toggleLabel, className, activeClassName }: Props) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <div data-collapsed={!open} className={cx('group', className, open && activeClassName)}>
      <div className="flex items-center gap-3 md:gap-3.5">
        {header}
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          aria-label={toggleLabel}
          onClick={() => setOpen((v) => !v)}
          className={cx('flex size-11 shrink-0 items-center justify-center md:hidden', open ? 'text-current' : 'text-text-secondary')}
        >
          {open ? <Minus aria-hidden="true" className="size-5" /> : <Plus aria-hidden="true" className="size-5" />}
        </button>
      </div>
      <div className="hidden group-data-[collapsed=true]:max-md:block">{summary}</div>
      <div id={id} className="group-data-[collapsed=true]:max-md:hidden">
        {children}
      </div>
    </div>
  );
}
