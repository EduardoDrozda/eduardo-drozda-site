'use client';

import { useEffect, useRef } from 'react';

interface Props {
  poster: string;
  mp4: string;
  webm: string;
  width: number;
  height: number;
  alt: string;
}

/**
 * Foto VHS animada como vídeo leve. Só carrega/toca quando entra na viewport;
 * com prefers-reduced-motion mostra apenas o pôster.
 */
export function ProfileVideo({ poster, mp4, webm, width, height, alt }: Props) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduce.matches || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry) return;
      if (entry.isIntersecting) void video.play().catch(() => undefined);
      else video.pause();
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      className="block size-full object-cover"
      width={width}
      height={height}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      aria-label={alt}
    >
      <source src={webm} type="video/webm" />
      <source src={mp4} type="video/mp4" />
    </video>
  );
}
