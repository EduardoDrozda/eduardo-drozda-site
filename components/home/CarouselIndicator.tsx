'use client';

import { useEffect, useState } from 'react';
import { cx } from '@/lib/cx';

/** Indicador "n/total" do carrossel mobile, atualizado conforme o card visível. */
export function CarouselIndicator({ targetId, total, hint }: { targetId: string; total: number; hint: string }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const track = document.getElementById(targetId);
    if (!track || typeof IntersectionObserver === 'undefined') return;
    const cards = Array.from(track.children);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setIndex(cards.indexOf(entry.target));
        }
      },
      { root: track, threshold: 0.6 },
    );
    cards.forEach((c) => observer.observe(c));
    return () => observer.disconnect();
  }, [targetId]);

  return (
    <div className="flex items-center gap-1.5 md:hidden" aria-hidden="true">
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={cx('h-1.5 rounded-[3px] transition-all', i === index ? 'w-5 bg-neon-magenta' : 'w-1.5 bg-text-muted/50')}
        />
      ))}
      <span className="type-mono-small ml-auto text-text-muted">
        {index + 1}/{total} · {hint}
      </span>
    </div>
  );
}
