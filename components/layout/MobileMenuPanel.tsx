'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { ArrowDown, ArrowRight, ArrowUpRight, X } from 'lucide-react';
import Link from 'next/link';
import { useRef, type ReactNode, type RefObject } from 'react';
import { buttonClass } from '@/components/ui/Button';
import type { AnalyticsEvent } from '@/lib/analytics';
import type { NavItem } from '@/lib/nav';

export interface MobileMenuProps {
  items: NavItem[];
  labels: { open: string; close: string; title: string; viewProjects: string; downloadCv: string; newTab: string };
  projectsHref: string;
  resume: { href: string; fileName: string };
  socials: Array<{ label: string; href: string; track?: AnalyticsEvent }>;
  logo: ReactNode;
  languageSwitcher: ReactNode;
  decor: ReactNode;
}

interface PanelProps extends MobileMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Botão que abriu o menu: recebe o foco de volta ao fechar. */
  trigger: RefObject<HTMLButtonElement | null>;
}

/**
 * Painel do menu em tela cheia (frame "Menu aberto" do Figma): foco preso, Escape fecha, fundo inerte.
 * Carregado sob demanda pelo `MobileMenu` para o Radix não pesar no carregamento inicial.
 */
export default function MobileMenuPanel({ items, labels, projectsHref, resume, socials, logo, languageSwitcher, decor, open, onOpenChange, trigger }: PanelProps) {
  const target = useRef<string | null>(null);
  const setOpen = onOpenChange;

  const go = (id: string) => {
    target.current = id;
    setOpen(false);
  };

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-bg-void"
          id="menu-mobile"
          onCloseAutoFocus={(event) => {
            const id = target.current;
            target.current = null;
            event.preventDefault();
            if (id) document.getElementById(id)?.focus({ preventScroll: true });
            else trigger.current?.focus();
          }}
        >
          <Dialog.Title className="sr-only">{labels.title}</Dialog.Title>
          <div className="mx-3 mt-3 flex h-14 items-center justify-between rounded-lg border border-scene-white/9 bg-bg-deep pr-2 pl-4">
            {logo}
            <Dialog.Close
              aria-label={labels.close}
              className="flex size-11 items-center justify-center rounded-md border border-neon-magenta/60 bg-neon-magenta/10 text-neon-magenta"
            >
              <X aria-hidden="true" className="size-5" />
            </Dialog.Close>
          </div>

          <nav aria-label={labels.title} className="mx-5 mt-8">
            <ol>
              {items.map((item, i) => (
                <li key={item.id} className="border-b border-scene-white/8">
                  <Link
                    href={item.href}
                    onClick={() => go(item.id)}
                    className="flex min-h-11 items-center gap-3.5 py-2.5"
                  >
                    <span className="type-mono-label text-neon-magenta">{String(i + 1).padStart(2, '0')}</span>
                    <span className="type-display-section-m uppercase text-text-primary">{item.label}</span>
                    {item.badge && (
                      <span className="type-mono-label rounded-sm bg-neon-magenta/16 px-1.5 py-0.5 text-[10px] tracking-[1px] text-neon-magenta">
                        {item.badge}
                      </span>
                    )}
                    <ArrowRight aria-hidden="true" className="ml-auto size-5 text-text-muted" />
                  </Link>
                </li>
              ))}
            </ol>
          </nav>

          <div className="mx-5 mt-6 flex flex-col gap-3.5">
            {languageSwitcher}
            <Link href={projectsHref} onClick={() => go('projetos')} className={buttonClass('primary', 'w-full')} data-track="projects_view">
              {labels.viewProjects} <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <a href={resume.href} download={resume.fileName} className={buttonClass('secondary', 'w-full')} data-track="cv_open">
              {labels.downloadCv} <ArrowDown aria-hidden="true" className="arrow-bounce size-4" />
            </a>
            <ul className="type-mono-small flex justify-center gap-5 text-text-secondary">
              {socials.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    data-track={s.track}
                    {...(s.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className="inline-flex min-h-11 items-center gap-1 hover:text-text-primary"
                  >
                    {s.label} <ArrowUpRight aria-hidden="true" className="size-3" />
                    {s.href.startsWith('http') && <span className="sr-only">{labels.newTab}</span>}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div aria-hidden="true" className="relative mt-auto h-[180px] shrink-0">
            {decor}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
