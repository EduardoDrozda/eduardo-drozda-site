'use client';

import { Plus } from 'lucide-react';
import { useId, useState, type ReactNode } from 'react';
import { cx } from '@/lib/cx';

interface Props {
  header: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  toggleLabel: string;
  className?: string;
  activeClassName?: string;
}

/**
 * Painel que abre/fecha com transição de altura e opacidade (grid 0fr ↔ 1fr). Só tem efeito no
 * mobile (variantes `max-md`); no desktop fica sempre aberto. Fechado, fica `invisible` (fora do
 * teclado e dos leitores de tela) depois da transição.
 */
const panel =
  'grid transition-[grid-template-rows,opacity,visibility] duration-(--duration-ui-slow) ease-standard motion-reduce:transition-none';

/**
 * Card que vira acordeão abaixo de 768px. O conteúdo está sempre no HTML;
 * o estado colapsado só tem efeito no mobile (via CSS), então não há divergência de hidratação.
 * O espaço entre o cabeçalho e o conteúdo fica dentro do conteúdo (padding), para sumir junto
 * com ele quando fecha.
 */
export function MobileCollapsible({ header, children, defaultOpen = false, toggleLabel, className, activeClassName }: Props) {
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
          {/* "+" gira até virar "×" ao abrir */}
          <Plus
            aria-hidden="true"
            className={cx(
              'size-5 transition-transform duration-(--duration-ui-slow) ease-standard motion-reduce:transition-none',
              open && 'rotate-135',
            )}
          />
        </button>
      </div>
      {/* Conteúdo (sempre aberto no desktop) */}
      <div
        id={id}
        className={cx(
          panel,
          'grid-rows-[1fr] max-md:group-data-[collapsed=true]:invisible max-md:group-data-[collapsed=true]:grid-rows-[0fr] max-md:group-data-[collapsed=true]:opacity-0',
        )}
      >
        <div className="min-h-0 overflow-hidden">{children}</div>
      </div>
    </div>
  );
}

/**
 * Resumo mostrado só com o card fechado, só no mobile. Vai dentro do `header`, logo abaixo do
 * título (como no Figma), e abre/fecha com a mesma transição do conteúdo.
 */
export function CollapsedSummary({ children }: { children: ReactNode }) {
  return (
    <div
      className={cx(
        panel,
        'md:hidden',
        'grid-rows-[0fr] opacity-0 invisible group-data-[collapsed=true]:visible group-data-[collapsed=true]:grid-rows-[1fr] group-data-[collapsed=true]:opacity-100',
      )}
    >
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}
