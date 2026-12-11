'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { cx } from '@/lib/cx';
import type { NavItem } from '@/lib/nav';

/**
 * Links das seções. Na home (spy = true) marca com aria-current="location" a seção visível;
 * enquanto o hero estiver em tela nenhum link fica ativo.
 */
export function NavLinks({ items, spy }: { items: NavItem[]; spy: boolean }) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    if (!spy || typeof IntersectionObserver === 'undefined') return;
    const sections = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);
    const visible = new Map<string, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) visible.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        // Ativa a seção que cruza a faixa central da tela; nenhuma se só o hero estiver visível.
        const current = [...visible.entries()].filter(([, ratio]) => ratio > 0).sort((a, b) => b[1] - a[1])[0];
        setActive(current ? current[0] : null);
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: [0, 0.01, 1] },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [items, spy]);

  return (
    <ul className="flex items-center gap-8">
      {items.map((item) => {
        const isActive = active === item.id;
        return (
          <li key={item.id}>
            <Link
              href={item.href}
              prefetch={spy ? false : undefined}
              aria-current={isActive ? 'location' : undefined}
              className={cx(
                'type-label-nav flex items-center gap-1.5 transition-colors hover:text-text-primary',
                isActive ? 'text-text-primary' : 'text-text-secondary',
              )}
            >
              {item.label}
              {item.badge && (
                <span className="type-mono-label rounded-sm bg-neon-magenta/16 px-1.5 py-0.5 text-[9px] tracking-[1px] text-neon-magenta">
                  {item.badge}
                </span>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
