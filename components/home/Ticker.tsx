import { Fragment } from 'react';
import { getTickerItems } from '@/content';
import { cx } from '@/lib/cx';

function Items({ hidden }: { hidden?: boolean }) {
  return (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center gap-6 pr-6 md:gap-8 md:pr-8">
      {getTickerItems().map((item) => (
        <Fragment key={item.label}>
          <li className={cx('whitespace-nowrap', 'ai' in item && item.ai ? 'text-neon-cyan' : 'text-text-secondary')}>
            {item.label}
          </li>
          <li aria-hidden="true" className="text-neon-magenta">
            ✦
          </li>
        </Fragment>
      ))}
    </ul>
  );
}

/** Faixa de tecnologias em loop horizontal. A primeira cópia é texto real; a segunda é decorativa. */
export function Ticker({ label }: { label: string }) {
  return (
    <div
      role="region"
      aria-label={label}
      className="ticker relative overflow-hidden border-y border-neon-magenta/55 bg-bg-deep"
    >
      <div className="ticker-track flex w-max py-4 font-mono text-[13px] font-semibold tracking-[2.5px] uppercase md:py-6 md:text-base md:tracking-[3px]">
        <Items />
        <Items hidden />
      </div>
    </div>
  );
}
