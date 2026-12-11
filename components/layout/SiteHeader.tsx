import { ArrowDown } from 'lucide-react';
import { LanguageSwitcher } from '@/components/i18n/LanguageSwitcher';
import { RetrowaveScene } from '@/components/scene/RetrowaveScene';
import { ButtonLink } from '@/components/ui/Button';
import { getProfile, getUi } from '@/content';
import type { Locale } from '@/lib/i18n';
import { navItems } from '@/lib/nav';
import { routes } from '@/lib/routes';
import { Logo } from './Logo';
import { MobileMenu } from './MobileMenu';
import { NavLinks } from './NavLinks';

interface Props {
  lang: Locale;
  /** Equivalentes da página atual nos dois idiomas. */
  alternates: Record<Locale, string>;
  /** Na home, ativa o destaque da seção visível. */
  isHome?: boolean;
}

export function SiteHeader({ lang, alternates, isHome = false }: Props) {
  const ui = getUi(lang);
  const profile = getProfile(lang);
  const items = navItems(lang);
  const home = routes.home(lang);
  const switcher = <LanguageSwitcher current={lang} hrefs={alternates} label={ui.nav.language} />;

  return (
    <header className="fixed inset-x-3 top-3 z-40 md:inset-x-6 md:top-6">
      <div className="mx-auto flex h-14 max-w-site items-center justify-between rounded-lg border border-scene-white/9 bg-bg-deep/60 pr-2 pl-4 backdrop-blur-xl md:h-[68px] md:rounded-xl md:pr-2.5 md:pl-6">
        <Logo href={home} label={`${profile.name}, ${ui.nav.home}`} className="text-base md:text-lg" prefetch={isHome ? false : undefined} />

        <nav aria-label={ui.nav.label} className="max-lg:hidden">
          <NavLinks items={items} spy={isHome} />
        </nav>

        <div className="flex items-center gap-3 lg:gap-5">
          {switcher}
          <ButtonLink
            href={profile.resumePdf}
            download={profile.resumeFileName}
            variant="secondary"
            className="w-[196px] py-[13px] max-lg:hidden"
            data-track="cv_open"
          >
            {ui.actions.downloadCv} <ArrowDown aria-hidden="true" className="arrow-bounce size-4" />
          </ButtonLink>
          <div className="lg:hidden">
            <MobileMenu
              items={items}
              projectsHref={routes.home(lang, 'projetos')}
              resume={{ href: profile.resumePdf, fileName: profile.resumeFileName }}
              socials={[
                { label: 'GitHub', href: profile.links.github, track: 'github_open' as const },
                { label: 'LinkedIn', href: profile.links.linkedin, track: 'linkedin_open' as const },
                { label: 'Email', href: `mailto:${profile.email}` },
              ]}
              labels={{
                open: ui.nav.openMenu,
                close: ui.nav.closeMenu,
                title: ui.nav.label,
                viewProjects: ui.actions.viewProjects,
                downloadCv: ui.actions.downloadCv,
                newTab: ui.actions.newTab,
              }}
              logo={<Logo href={home} label={`${profile.name}, ${ui.nav.home}`} className="text-base" prefetch={isHome ? false : undefined} />}
              languageSwitcher={
                <LanguageSwitcher
                  current={lang}
                  hrefs={alternates}
                  label={ui.nav.language}
                  variant="segmented"
                />
              }
              decor={<RetrowaveScene kind="footer" />}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
