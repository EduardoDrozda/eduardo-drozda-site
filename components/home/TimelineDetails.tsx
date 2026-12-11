'use client';

import { ChevronDown } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { buttonClass } from '@/components/ui/Button';

/** No mobile, só as 3 experiências mais recentes mostram destaques até o visitante pedir todas. */
export function TimelineDetails({ children, showLabel, hideLabel }: { children: ReactNode; showLabel: string; hideLabel: string }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div data-expanded={expanded} className="group/timeline flex flex-col gap-6">
      {children}
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls="timeline-list"
        onClick={() => setExpanded((v) => !v)}
        className={buttonClass('ghost', 'w-full md:hidden')}
      >
        {expanded ? hideLabel : showLabel}
        <ChevronDown aria-hidden="true" className={`size-4 transition-transform ${expanded ? 'rotate-180' : ''}`} />
      </button>
    </div>
  );
}
