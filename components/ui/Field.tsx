import type { ComponentProps } from 'react';
import { cx } from '@/lib/cx';

/**
 * Primitivas de formulário no formato do shadcn/ui (Input, Textarea, Label, `data-slot`),
 * estilizadas só com os tokens v2: foco cyan como no frame "contato.sh" e erro em sun/pink.
 * O Label é um <label> nativo — o Radix Label do shadcn não traz ganho aqui e pesaria no bundle.
 */
const field =
  'type-body-m w-full rounded-md border border-border-subtle bg-bg-void/70 px-4 text-text-primary placeholder:text-text-muted outline-none transition-[border-color,box-shadow] duration-(--duration-ui-base) ease-standard hover:border-scene-white/24 focus-visible:border-neon-cyan focus-visible:shadow-glow-cyan-md aria-invalid:border-sun-pink disabled:opacity-60';

export function Input({ className, ...props }: ComponentProps<'input'>) {
  return <input data-slot="input" className={cx(field, 'h-12', className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
  return <textarea data-slot="textarea" className={cx(field, 'min-h-36 resize-y py-3', className)} {...props} />;
}

export function Label({ className, ...props }: ComponentProps<'label'>) {
  return <label data-slot="label" className={cx('type-mono-label text-text-secondary', className)} {...props} />;
}

export function FieldError({ id, children }: { id: string; children?: string }) {
  if (!children) return null;
  return (
    <p id={id} className="type-body-s text-sun-pink">
      {children}
    </p>
  );
}
