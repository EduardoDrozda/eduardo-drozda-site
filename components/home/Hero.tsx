import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react';
import { RetrowaveScene } from '@/components/scene/RetrowaveScene';
import { ButtonLink } from '@/components/ui/Button';
import { Ticker } from './Ticker';
import { getProfile, getUi } from '@/content';
import type { Locale } from '@/lib/i18n';
import '@/components/ui/vhs.css';
import './home.css';

export function Hero({ lang }: { lang: Locale }) {
  const profile = getProfile(lang);
  const ui = getUi(lang);
  const [first, second, third] = profile.tagline.split('✦').map((s) => s.trim());
  const [given, family] = [profile.givenName, profile.familyName];

  return (
    // Primeira tela inteira (até 1400px, para renderizadores com tela muito alta): cena, conteúdo, "Role para explorar" e a faixa de tecnologias.
    <section aria-labelledby="hero-title" className="relative isolate flex min-h-[min(100svh,1400px)] flex-col">
      <div className="relative flex flex-1 flex-col overflow-hidden">
        <RetrowaveScene kind="hero" />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 z-[1] h-[60px] bg-linear-to-b from-transparent to-bg-void md:h-[90px]"
        />

        {/* Centralizado na vertical entre a barra fixa (padding do topo) e o "Role para explorar". */}
        <div className="relative z-10 mx-auto flex w-full max-w-[1200px] flex-1 flex-col items-center justify-center gap-7 px-5 pt-[96px] pb-6 text-center md:gap-9 md:pt-[120px]">
          <div className="flex flex-col items-center gap-3.5 md:gap-[18px]">
            <p className="type-mono-label flex items-center gap-2 rounded-pill border border-neon-cyan/38 bg-neon-cyan/8 py-[7px] pr-4 pl-3 text-[11px] text-neon-cyan md:gap-2.5 md:py-2 md:pl-3.5 md:text-xs">
              <span
                aria-hidden="true"
                className="live-dot size-[7px] rounded-pill bg-neon-cyan shadow-glow-cyan-sm md:size-2"
              />
              {profile.availability}
            </p>

            <p className="type-mono-label text-[11px] leading-[1.7] tracking-[2.5px] text-text-secondary md:text-sm md:tracking-[4px] [text-shadow:0_0_2px_var(--color-bg-void),0_0_10px_var(--color-bg-void),0_0_24px_var(--color-bg-void)]">
              {first} <span className="text-neon-magenta">✦</span> {second}{' '}
              {/* No mobile "✦ AI ENGINEER" quebra inteiro para a segunda linha, sem perder a estrela. */}
              <span className="whitespace-nowrap max-md:block">
                <span className="text-neon-magenta">✦</span> {third}
              </span>
            </p>

            <h1
              id="hero-title"
              className="type-display-hero-m md:type-display-hero flex flex-col items-center uppercase md:block"
            >
              <span className="chrome-text vhs-text inline-block" data-text={given}>
                {given}
              </span>{' '}
              <span className="chrome-text vhs-text vhs-text-late inline-block" data-text={family}>
                {family}
              </span>
            </h1>

            <p className="type-body-m md:type-body-l max-w-[760px] text-text-primary/90 [text-shadow:0_0_2px_var(--color-bg-void),0_0_10px_var(--color-bg-void),0_0_24px_var(--color-bg-void)]">
              {profile.summary}
            </p>
          </div>

          {/* Mobile: Ver projetos e Baixar CV em largura total, GitHub + LinkedIn lado a lado; desktop: os quatro na mesma linha. */}
          <div className="flex w-full max-w-[350px] flex-wrap gap-2.5 md:w-auto md:max-w-none md:flex-nowrap md:gap-3">
            <ButtonLink
              href="#projetos"
              variant="primary"
              className="flex-1 whitespace-nowrap max-md:basis-full max-md:px-4 md:w-[210px] md:flex-none"
              data-track="projects_view"
            >
              {ui.actions.viewProjects}
              <ArrowRight aria-hidden="true" className="size-4" />
            </ButtonLink>
            <ButtonLink
              href={profile.resumePdf}
              download={profile.resumeFileName}
              variant="secondary"
              className="bg-bg-void/85! whitespace-nowrap backdrop-blur-sm max-md:flex-1 max-md:basis-full max-md:px-4 md:w-[210px]"
              data-track="cv_open"
              aria-label={`${ui.actions.downloadCv} (PDF)`}
            >
              {ui.actions.downloadCv}
              <ArrowDown aria-hidden="true" className="arrow-bounce size-4" />
            </ButtonLink>
            <ButtonLink
              href={profile.links.github}
              external
              variant="ghost"
              className="bg-bg-void/85! backdrop-blur-sm max-md:flex-1 max-md:basis-[40%] max-md:px-4 md:w-[210px]"
              data-track="github_open"
            >
              GitHub <ArrowUpRight aria-hidden="true" className="size-4" />
              <span className="sr-only">{ui.actions.newTab}</span>
            </ButtonLink>
            <ButtonLink
              href={profile.links.linkedin}
              external
              variant="ghost"
              className="bg-bg-void/85! backdrop-blur-sm max-md:flex-1 max-md:basis-[40%] max-md:px-4 md:w-[210px]"
              data-track="linkedin_open"
            >
              LinkedIn <ArrowUpRight aria-hidden="true" className="size-4" />
              <span className="sr-only">{ui.actions.newTab}</span>
            </ButtonLink>
          </div>
        </div>

        {/* No fluxo e empurrado para a base: fica no rodapé da primeira tela sem sobrepor o conteúdo. */}
        <a
          href="#sobre"
          className="scroll-cue type-mono-label relative z-10 mx-auto mb-6 flex shrink-0 items-center gap-2.5 rounded-pill bg-bg-void/72 px-4 py-2 text-[10px] text-text-secondary md:mb-8 md:text-xs"
        >
          {ui.actions.scroll}
          <ArrowDown aria-hidden="true" className="arrow-bounce size-3.5 text-neon-cyan" />
        </a>
      </div>
      {/* Respiro abaixo da faixa: as duas bordas aparecem inteiras dentro da primeira tela. */}
      <div className="pb-0.5">
        <Ticker label={lang === 'en' ? 'Technologies' : 'Tecnologias'} />
      </div>
    </section>
  );
}
