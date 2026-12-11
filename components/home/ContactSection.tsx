import { ArrowDown, ArrowUpRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { ContactUnavailable } from '@/components/contact/ContactUnavailable';
import { ContactWindow } from '@/components/contact/ContactWindow';
import { ButtonLink } from '@/components/ui/Button';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { getProfile, getUi } from '@/content';
import type { Locale } from '@/lib/i18n';

/** `form` permite que a mudança de contato injete o formulário; sem ele, mostra o estado indisponível. */
export function ContactSection({ lang, form }: { lang: Locale; form?: ReactNode }) {
  const profile = getProfile(lang);
  const ui = getUi(lang);
  const t = ui.sections.contact;
  const rows = [
    { label: t.location, value: profile.location.label },
    { label: t.languages, value: profile.languages.map((l) => `${l.name} (${l.level})`).join(' · ') },
  ];

  return (
    <section
      id="contato"
      tabIndex={-1}
      aria-labelledby="contato-title"
      className="bg-linear-to-b from-bg-deep to-bg-void px-5 pt-[72px] pb-14 md:px-10 md:pt-[120px] md:pb-[100px] xl:px-20"
    >
      <div className="mx-auto grid max-w-site gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,560px)] md:gap-20">
        <div className="flex flex-col gap-6 md:gap-9">
          <SectionHeader id="contato-title" label={t.label} title={t.title} description={t.description} />

          <dl className="flex flex-col gap-3.5 md:gap-[18px]">
            <div className="flex flex-col gap-1 md:gap-1.5">
              <dt className="type-mono-label text-[10px] text-text-muted md:text-xs">{t.email}</dt>
              <dd>
                <a
                  href={`mailto:${profile.email}`}
                  className="type-heading-m md:type-heading-l break-all text-neon-cyan text-shadow-neon-cyan hover:underline"
                >
                  {profile.email}
                </a>
              </dd>
            </div>
            {rows.map((r) => (
              <div key={r.label} className="flex flex-col gap-0.5 md:flex-row md:items-center md:gap-4">
                <dt className="type-mono-label text-[10px] text-text-muted md:w-[90px] md:text-xs">{r.label}</dt>
                <dd className="type-body-s md:type-body-m text-text-primary">{r.value}</dd>
              </div>
            ))}
            <div className="flex flex-col gap-0.5 md:flex-row md:items-center md:gap-4">
              <dt className="type-mono-label text-[10px] text-text-muted md:w-[90px] md:text-xs">{t.status}</dt>
              <dd className="type-body-s md:type-body-m flex items-center gap-2.5 text-text-primary">
                <span aria-hidden="true" className="size-2 rounded-pill bg-neon-cyan shadow-glow-cyan-sm" />
                {profile.availability}
              </dd>
            </div>
          </dl>

          <div className="grid grid-cols-2 gap-2.5 md:flex md:gap-3">
            <ButtonLink href={profile.links.github} external variant="ghost" data-track="github_open">
              GitHub <ArrowUpRight aria-hidden="true" className="size-4" />
              <span className="sr-only">{ui.actions.newTab}</span>
            </ButtonLink>
            <ButtonLink href={profile.links.linkedin} external variant="ghost" data-track="linkedin_open">
              LinkedIn <ArrowUpRight aria-hidden="true" className="size-4" />
              <span className="sr-only">{ui.actions.newTab}</span>
            </ButtonLink>
            <ButtonLink
              href={profile.resumePdf}
              download={profile.resumeFileName}
              variant="secondary"
              className="col-span-2 md:min-w-[196px]"
              data-track="cv_open"
            >
              {ui.actions.downloadCv} <ArrowDown aria-hidden="true" className="arrow-bounce size-4" />
            </ButtonLink>
          </div>
        </div>

        <div id="contact-form" className="reveal">
          <ContactWindow>
            {form ?? <ContactUnavailable title={t.unavailableTitle} message={t.unavailableMessage} email={profile.email} />}
          </ContactWindow>
        </div>
      </div>
    </section>
  );
}
