import { ArrowDown } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { ButtonLink } from '@/components/ui/Button';
import {
  getAi,
  getCertifications,
  getEducation,
  getExperiences,
  getFaq,
  getProfile,
  getProjects,
  getSkillCategories,
  getUi,
} from '@/content';
import type { Locale } from '@/lib/i18n';
import { routes } from '@/lib/routes';
import './cv.css';

function Block({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-5 border-t border-border-subtle pt-8">
      <h2 id={id} className="type-display-card uppercase text-text-primary">
        {title}
      </h2>
      {children}
    </section>
  );
}

export function ResumePage({ lang }: { lang: Locale }) {
  const profile = getProfile(lang);
  const ui = getUi(lang);
  const t = ui.cv;
  const experiences = getExperiences(lang);
  const skills = getSkillCategories(lang);
  const ai = getAi(lang);
  const projects = getProjects(lang);
  const education = getEducation(lang);
  const faq = getFaq(lang);

  return (
    <article className="cv-page px-5 pt-[108px] pb-16 md:px-10 md:pt-[148px] md:pb-[120px]">
      <div className="mx-auto flex max-w-[900px] flex-col gap-10">
        <header className="flex flex-col gap-4">
          <p className="type-mono-label cv-accent text-neon-cyan">{t.title}</p>
          <h1 className="type-display-section-m md:type-display-section uppercase text-text-primary">{profile.name}</h1>
          <p className="type-heading-m cv-accent text-neon-cyan">{profile.headline}</p>
          <p className="type-body-s cv-muted flex flex-wrap gap-x-3 gap-y-1 text-text-secondary">
            <span>{profile.location.label}</span>
            <span aria-hidden="true">·</span>
            <a href={`mailto:${profile.email}`} className="text-neon-cyan hover:underline">
              {profile.email}
            </a>
            <span aria-hidden="true">·</span>
            <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer" className="hover:underline" data-track="linkedin_open">
              linkedin.com/in/eduardodrozda
            </a>
            <span aria-hidden="true">·</span>
            <a href={profile.links.github} target="_blank" rel="noopener noreferrer" className="hover:underline" data-track="github_open">
              github.com/EduardoDrozda
            </a>
          </p>
          <div className="no-print">
            <ButtonLink href={profile.resumePdf} download={profile.resumeFileName} variant="secondary" className="min-w-[206px]" data-track="cv_open">
              {ui.actions.downloadPdf} <ArrowDown aria-hidden="true" className="arrow-bounce size-4" />
            </ButtonLink>
          </div>
        </header>

        <Block id="cv-summary" title={t.summary}>
          <p className="type-body-l text-text-primary">{profile.summary}</p>
          {profile.bio.slice(1).map((p) => (
            <p key={p.slice(0, 24)} className="type-body-m cv-muted text-text-secondary">
              {p}
            </p>
          ))}
        </Block>

        <Block id="cv-experience" title={t.experience}>
          <ol className="flex flex-col gap-8">
            {experiences.map((exp) => (
              <li key={exp.id}>
                <article className="flex flex-col gap-2">
                  <h3 className="type-heading-m text-text-primary">
                    {exp.role} · {[exp.company, ...exp.clients].join(' · ')}
                  </h3>
                  <p className="type-mono-label cv-accent text-neon-cyan">
                    <time dateTime={exp.start}>{exp.period.split(' – ')[0]}</time> –{' '}
                    <time dateTime={exp.end}>{exp.period.split(' – ')[1]}</time>
                    <span className="cv-muted text-text-muted"> · {exp.duration}</span>
                  </p>
                  <p className="type-body-m text-text-primary/90">{exp.context}</p>
                  <ul className="flex list-disc flex-col gap-1.5 pl-5 marker:text-neon-magenta">
                    {exp.highlights.map((h) => (
                      <li key={h.slice(0, 32)} className="type-body-s cv-muted text-text-secondary">
                        {h}
                      </li>
                    ))}
                  </ul>
                  <p className="type-mono-small cv-muted text-text-muted">{exp.stack.join(' · ')}</p>
                </article>
              </li>
            ))}
          </ol>
        </Block>

        <Block id="cv-skills" title={t.skills}>
          <dl className="grid gap-4 md:grid-cols-2">
            {skills.map((c) => (
              <div key={c.id} className="flex flex-col gap-1">
                <dt className="type-mono-label cv-accent text-neon-magenta">{c.name}</dt>
                <dd className="type-body-s cv-muted text-text-secondary">{c.items.join(', ')}</dd>
              </div>
            ))}
          </dl>
        </Block>

        <Block id="cv-ai" title={t.ai}>
          <ul className="grid gap-4 md:grid-cols-2">
            {ai.capabilities.map((cap) => (
              <li key={cap.id} className="flex flex-col gap-1">
                <h3 className="type-heading-m text-text-primary">{cap.title}</h3>
                <p className="type-body-s cv-muted text-text-secondary">{cap.body}</p>
              </li>
            ))}
          </ul>
        </Block>

        <Block id="cv-projects" title={t.projects}>
          <ul className="flex flex-col gap-5">
            {projects.map((p) => (
              <li key={p.slug} className="flex flex-col gap-1">
                <h3 className="type-heading-m text-text-primary">
                  <Link href={routes.project(lang, p.slug)} className="hover:text-neon-cyan">
                    {p.title}
                  </Link>{' '}
                  <span className="type-body-s cv-muted text-text-secondary">· {p.tagline}</span>
                </h3>
                <p className="type-body-s cv-muted text-text-secondary">{p.role}</p>
                <p className="type-mono-small cv-muted text-text-muted">{p.stack.join(' · ')}</p>
              </li>
            ))}
          </ul>
        </Block>

        <Block id="cv-education" title={t.education}>
          <ul className="flex flex-col gap-2">
            {education.map((ed) => (
              <li key={ed.id} className="type-body-m text-text-primary">
                {ed.degree}, {ed.institution}{' '}
                <span className="cv-muted text-text-muted">
                  ({ed.inProgress ? ui.sections.experience.inProgress : ed.end})
                </span>
              </li>
            ))}
          </ul>
          <p className="type-body-m text-text-primary">
            {profile.languages.map((l) => `${l.name}: ${l.level}`).join(' · ')}
          </p>
        </Block>

        <Block id="cv-certifications" title={t.certifications}>
          <ul className="type-body-s cv-muted flex list-disc flex-col gap-1 pl-5 text-text-secondary">
            {getCertifications().map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </Block>

        <Block id="cv-faq" title={t.faq}>
          <dl className="flex flex-col gap-5">
            {faq.map((item) => (
              <div key={item.question} className="flex flex-col gap-1.5">
                <dt className="type-heading-m text-text-primary">{item.question}</dt>
                <dd className="type-body-m cv-muted text-text-secondary">{item.answer}</dd>
              </div>
            ))}
          </dl>
        </Block>
      </div>
    </article>
  );
}
