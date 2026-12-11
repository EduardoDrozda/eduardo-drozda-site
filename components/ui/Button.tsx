import Link from 'next/link';
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { cx } from '@/lib/cx';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';

const base =
  'type-button-label inline-flex min-h-11 items-center justify-center gap-2 rounded-sm px-[26px] py-[17px] text-center transition-[transform,box-shadow,background-color,border-color,color] duration-(--duration-ui-slow) ease-standard hover:-translate-y-px active:translate-y-0 disabled:pointer-events-none disabled:opacity-60';

const variants: Record<ButtonVariant, string> = {
  primary:
    'bg-linear-to-r from-neon-magenta to-neon-purple text-text-primary shadow-glow-magenta-md hover:shadow-glow-magenta-lg',
  // Hover magenta (mesmo destaque dos cards de IA); o fundo não muda para manter a leitura sobre a cena.
  secondary:
    'border-[1.5px] border-neon-cyan bg-neon-cyan/6 text-neon-cyan shadow-glow-cyan-md hover:border-neon-magenta hover:text-neon-magenta hover:shadow-glow-magenta-lg',
  ghost:
    'border border-scene-white/16 bg-scene-white/4 text-text-primary hover:border-neon-magenta/80 hover:text-neon-magenta hover:shadow-glow-magenta-lg',
};

export const buttonClass = (variant: ButtonVariant = 'primary', className?: string) =>
  cx(base, variants[variant], className);

type CommonProps = { variant?: ButtonVariant; className?: string; children: ReactNode };

type LinkProps = CommonProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'className' | 'children'> & {
    href: string;
    /** Links externos, downloads e âncoras da própria página usam <a>; rotas internas usam next/link. */
    external?: boolean;
  };

export function ButtonLink({ variant = 'primary', className, children, href, external, ...rest }: LinkProps) {
  const cls = buttonClass(variant, className);
  if (external || rest.download !== undefined || href.startsWith('#')) {
    return (
      <a
        href={href}
        className={cls}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        {...rest}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls} {...rest}>
      {children}
    </Link>
  );
}

type NativeButtonProps = CommonProps & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'>;

export function Button({ variant = 'primary', className, children, type = 'button', ...rest }: NativeButtonProps) {
  return (
    <button type={type} className={buttonClass(variant, className)} {...rest}>
      {children}
    </button>
  );
}
