import Image from 'next/image';
import type { Resolved, Project } from '@/content';
import { cx } from '@/lib/cx';

type P = Resolved<Project>;

/** Capa decorativa retrowave para projetos sem screenshot (nunca uma imagem falsa de produto). */
export function ProjectCover({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cx('relative isolate flex items-end justify-center overflow-hidden bg-linear-to-b from-scene-sky-mid via-scene-sky-low to-scene-sky-horizon', className)}>
      <div className="absolute bottom-[38%] left-1/2 size-40 -translate-x-1/2 translate-y-1/2 rounded-full bg-linear-to-b from-scene-sun-light via-sun-orange to-sun-pink shadow-glow-sun" />
      <div
        className="absolute inset-x-0 bottom-0 h-[38%] bg-scene-floor-mid bg-[repeating-linear-gradient(to_bottom,transparent_0_14px,var(--color-neon-cyan)_14px_15px),repeating-linear-gradient(to_right,transparent_0_34px,var(--color-neon-cyan)_34px_35px)] opacity-90"
      />
      <div className="absolute inset-x-0 bottom-[38%] h-0.5 bg-neon-magenta shadow-glow-horizon" />
    </div>
  );
}

/**
 * Mídia do projeto dentro de uma "janela de navegador". A área da imagem usa a proporção real do
 * screenshot, então nada é cortado; sem screenshot, a capa decorativa usa 16:10.
 */
export function ProjectMedia({
  project,
  priority,
  sizes,
  className,
}: {
  project: P;
  priority?: boolean;
  sizes: string;
  className?: string;
}) {
  const host = project.url ? new URL(project.url).host.replace(/^www\./, '') + new URL(project.url).pathname.replace(/\/$/, '') : null;
  return (
    <div className={cx('flex flex-col bg-bg-deep', className)}>
      <div className="flex items-center gap-2 bg-surface-raised px-3.5 py-2.5">
        <span aria-hidden="true" className="size-[9px] rounded-pill bg-sun-pink/85" />
        <span aria-hidden="true" className="size-[9px] rounded-pill bg-sun-yellow/85" />
        <span aria-hidden="true" className="size-[9px] rounded-pill bg-neon-cyan/85" />
        <span className="type-mono-small ml-1 truncate rounded-sm bg-bg-void/70 px-3 py-1 text-[11px] text-text-muted md:text-xs">
          {host ? `https://${host}` : project.title}
        </span>
      </div>
      {project.image ? (
        <div className="relative w-full" style={{ aspectRatio: `${project.image.width} / ${project.image.height}` }}>
          <Image
            src={project.image.src}
            alt={project.image.alt}
            fill
            sizes={sizes}
            {...(priority ? { loading: 'eager' as const, fetchPriority: 'high' as const } : {})}
            className="object-cover"
          />
        </div>
      ) : (
        <ProjectCover className="aspect-[16/10] w-full" />
      )}
    </div>
  );
}
