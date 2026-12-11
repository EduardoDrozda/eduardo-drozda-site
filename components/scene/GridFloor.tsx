import { grid } from '@/lib/scene';

/** Grid em perspectiva estático (eco do hero) usado como decoração de seções. */
export function GridFloor({ className }: { className?: string }) {
  const g = grid('hero');
  let horizontal = '';
  for (const line of g.horizontal) horizontal += `M0 ${line.y}H${g.width}`;
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className={className}
      viewBox={`0 0 ${g.width} ${g.height}`}
      preserveAspectRatio="xMidYMin slice"
    >
      <path d={g.vertical + horizontal} style={{ fill: 'none', stroke: 'var(--color-neon-cyan)', strokeWidth: 1.2 }} />
    </svg>
  );
}
