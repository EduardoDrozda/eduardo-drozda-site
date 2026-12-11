'use client';

import { Menu } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { consumeMenuOpen } from '@/lib/lang-scroll';
import type { MobileMenuProps } from './MobileMenuPanel';

const loadPanel = () => import('./MobileMenuPanel');
const MobileMenuPanel = dynamic(loadPanel, { ssr: false });

/**
 * Botão do menu mobile. O painel (Radix Dialog) só é baixado na primeira interação —
 * o download começa já no toque/hover/foco, antes do clique — mantendo o JS inicial no orçamento.
 */
export function MobileMenu(props: MobileMenuProps) {
  const [open, setOpen] = useState(false);
  const [requested, setRequested] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const preload = () => void loadPanel();

  // Troca de idioma feita pelo menu: a página do outro idioma monta com o menu já aberto.
  useEffect(() => {
    if (!consumeMenuOpen()) return;
    const frame = requestAnimationFrame(() => {
      setRequested(true);
      setOpen(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-label={props.labels.open}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? 'menu-mobile' : undefined}
        onPointerEnter={preload}
        onPointerDown={preload}
        onFocus={preload}
        onClick={() => {
          setRequested(true);
          setOpen(true);
        }}
        className="flex size-11 items-center justify-center rounded-md border border-scene-white/14 text-text-primary"
      >
        <Menu aria-hidden="true" className="size-5" />
      </button>
      {requested && <MobileMenuPanel {...props} open={open} onOpenChange={setOpen} trigger={trigger} />}
    </>
  );
}
