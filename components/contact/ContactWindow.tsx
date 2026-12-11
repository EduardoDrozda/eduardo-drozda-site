import type { ReactNode } from 'react';

/** Janela "contato.sh" do design v2, que hospeda o formulário (ou o aviso de indisponível). */
export function ContactWindow({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border-subtle bg-bg-deep/90 shadow-glow-purple-lg md:rounded-[18px]">
      <div className="flex items-center gap-2 bg-surface-raised px-4 py-3">
        <span aria-hidden="true" className="size-2.5 rounded-pill bg-sun-pink/90" />
        <span aria-hidden="true" className="size-2.5 rounded-pill bg-sun-yellow/90" />
        <span aria-hidden="true" className="size-2.5 rounded-pill bg-neon-cyan/90" />
        <span className="type-mono-small ml-1 text-text-muted">contato.sh</span>
      </div>
      <div className="p-5 md:p-7">{children}</div>
    </div>
  );
}
