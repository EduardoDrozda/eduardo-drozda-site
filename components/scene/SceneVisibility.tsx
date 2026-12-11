'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/** Pausa as animações da cena quando ela sai da viewport (data-paused) e retoma ao voltar. */
export function SceneVisibility({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry) el.dataset.paused = String(!entry.isIntersecting);
      },
      { rootMargin: '64px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={className} aria-hidden="true" data-paused="false">
      {children}
    </div>
  );
}
