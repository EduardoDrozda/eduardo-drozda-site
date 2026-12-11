import { ArrowUp } from 'lucide-react';
import Link from 'next/link';
import { RetrowaveScene } from '@/components/scene/RetrowaveScene';
import { getProfile, getUi } from '@/content';
import type { Locale } from '@/lib/i18n';
import { navItems } from '@/lib/nav';
import { routes } from '@/lib/routes';
import { Logo } from './Logo';

export function SiteFooter({ lang }: { lang: Locale }) {
  const profile = getProfile(lang);
  const ui = getUi(lang);
  const year = 2026;

  return (
    <footer className="relative isolate h-[560px] overflow-hidden md:h-[520px]">
      <RetrowaveScene kind="footer" />
      <div className="relative z-10 mx-auto flex max-w-[330px] flex-col items-center gap-3 pt-11 text-center md:max-w-none md:gap-3.5 md:pt-[52px]">
        <Logo href={routes.home(lang)} label={`${profile.name}, ${ui.nav.home}`} className="text-[22px] md:text-[26px]" />
        <p className="type-body-s text-text-secondary">{profile.headline}</p>
        <nav aria-label={ui.nav.label}>
          <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1 md:gap-6">
            {navItems(lang).map((item) => (
              <li key={item.id}>
                <Link href={item.href} className="type-label-nav inline-flex min-h-11 items-center text-text-secondary hover:text-text-primary">
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href={routes.cv(lang)} className="type-label-nav inline-flex min-h-11 items-center text-text-secondary hover:text-text-primary">
                {ui.cv.title}
              </Link>
            </li>
          </ul>
        </nav>
        <a href="#conteudo" className="type-label-nav inline-flex min-h-11 items-center gap-1.5 text-neon-cyan hover:underline">
          {ui.actions.backToTop} <ArrowUp aria-hidden="true" className="size-4" />
        </a>
      </div>
      <p className="type-mono-small absolute bottom-6 left-1/2 z-10 w-max max-w-[90%] -translate-x-1/2 rounded-pill bg-bg-void/75 px-3 py-1.5 text-center text-[10px] text-text-secondary md:bottom-8 md:px-4 md:py-2 md:text-xs">
        © {year} {profile.name}. {ui.footer.rights} · {ui.footer.madeWith}
      </p>
    </footer>
  );
}
