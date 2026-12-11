import Link from 'next/link';
import { cx } from '@/lib/cx';
import '@/components/ui/vhs.css';

/** Logo "ED//DROZDA" com o glitch VHS do título. O texto visível é decorativo; o nome acessível vem do sr-only. */
export function Logo({ href, className, label, prefetch }: { href: string; className?: string; label: string; prefetch?: boolean }) {
  return (
    <Link href={href} prefetch={prefetch} className={cx('font-title tracking-[1px] text-text-primary', className)}>
      <span aria-hidden="true" className="vhs-text inline-block" data-text="ED//DROZDA">
        ED<span className="text-neon-magenta">{'//'}</span>DROZDA
      </span>
      <span className="sr-only">{label}</span>
    </Link>
  );
}
