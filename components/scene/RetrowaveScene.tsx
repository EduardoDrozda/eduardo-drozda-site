import type { CSSProperties } from 'react';
import { cx } from '@/lib/cx';
import { centerCityPaths, grid, mountainPaths, stars, sun, type SceneVariant } from '@/lib/scene';
import { SceneVisibility } from './SceneVisibility';
import './scene.css';

type Kind = 'hero' | 'footer';

/** Dimensões dos frames do Figma (px) usadas para posicionar as camadas a partir da base. */
const LAYOUT: Record<
  SceneVariant,
  { floor: number; haze: [number, number]; mountains: boolean; stars: boolean }
> = {
  hero: { floor: 220, haze: [1100, 560], mountains: true, stars: true },
  'hero-m': { floor: 114, haze: [560, 320], mountains: true, stars: true },
  footer: { floor: 130, haze: [900, 360], mountains: false, stars: false },
  'footer-m': { floor: 120, haze: [460, 240], mountains: false, stars: false },
};

const color = (token: string) => `var(--color-${token})`;

function Stars({ variant }: { variant: 'hero' | 'hero-m' }) {
  const s = stars(variant);
  return (
    <svg
      className="rw-stars"
      viewBox={`0 0 ${s.width} ${s.height}`}
      preserveAspectRatio="xMidYMin slice"
      aria-hidden="true"
      focusable="false"
    >
      {[0, 1, 2].map((group) => (
        <g key={group} className={`rw-anim rw-twinkle rw-twinkle-${group}`}>
          {s.items
            .filter((star) => star.group === group)
            .map((star, i) => (
              <circle
                key={i}
                cx={star.x}
                cy={star.y}
                r={star.r}
                style={{
                  fill: color(star.tint ? 'scene-chrome-light' : 'scene-white'),
                  opacity: star.opacity,
                }}
              />
            ))}
        </g>
      ))}
    </svg>
  );
}

function Sun({ variant, id }: { variant: SceneVariant; id: string }) {
  const s = sun(variant);
  const floor = LAYOUT[variant].floor;
  return (
    <div
      className="rw-sun"
      style={
        { width: s.size, height: s.size, bottom: floor - (s.size - s.visible) } as CSSProperties
      }
    >
      <div className="rw-anim rw-sun-glow" />
      <svg
        viewBox={`0 0 ${s.size} ${s.size}`}
        width={s.size}
        height={s.size}
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <linearGradient id={`${id}-sun-fill`} x1="0" y1="0" x2="0" y2="1">
            {s.stops.map(([offset, token]) => (
              <stop key={offset} offset={offset} style={{ stopColor: color(token) }} />
            ))}
          </linearGradient>
          <mask
            id={`${id}-sun-mask`}
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width={s.size}
            height={s.size}
          >
            <rect width={s.size} height={s.size} style={{ fill: color('scene-white') }} />
            {s.stripes.map((stripe) => (
              <rect
                key={stripe.y}
                className="rw-anim rw-stripe"
                x={-10}
                y={stripe.y}
                width={s.size + 20}
                height={stripe.h}
                style={
                  {
                    fill: color('scene-black'),
                    '--dy': `${stripe.dy}px`,
                    '--sy': stripe.sy,
                  } as CSSProperties
                }
              />
            ))}
          </mask>
        </defs>
        <circle
          cx={s.size / 2}
          cy={s.size / 2}
          r={s.size / 2}
          fill={`url(#${id}-sun-fill)`}
          mask={`url(#${id}-sun-mask)`}
        />
      </svg>
    </div>
  );
}

function Mountains({
  variant,
  id,
  valley = true,
}: {
  variant: 'hero' | 'hero-m';
  id: string;
  valley?: boolean;
}) {
  const m = mountainPaths(variant);
  return (
    <svg
      className="rw-mountains rw-anim rw-parallax"
      viewBox={`${m.minX} 0 ${m.width} ${m.height}`}
      preserveAspectRatio="xMidYMax slice"
      style={{ height: m.height, bottom: LAYOUT[variant].floor }}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`${id}-mountain-fill`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: color('scene-mountain-top') }} />
          <stop offset="1" style={{ stopColor: color('scene-mountain-bottom') }} />
        </linearGradient>
      </defs>
      {valley && <path d={m.valley} style={{ fill: color('scene-valley') }} />}
      {m.fill.map((d, i) => (
        <path key={i} d={d} fill={`url(#${id}-mountain-fill)`} />
      ))}
      <path d={m.dim} className="rw-wire-dim" />
      <path d={m.bright} className="rw-wire-bright" />
    </svg>
  );
}

/** Cores das camadas da cidade central, de trás para a frente (rosada → roxa → escura). */
const CITY_TONES = [
  'color-mix(in srgb, var(--color-neon-magenta) 42%, var(--color-scene-haze))',
  'color-mix(in srgb, var(--color-neon-purple) 30%, var(--color-scene-haze))',
  'color-mix(in srgb, var(--color-scene-haze) 75%, var(--color-scene-black))',
] as const;

/**
 * Cidade central: silhuetas em três tons recortadas contra o sol, entre as encostas das montanhas
 * (que ficam na frente das pontas). Antenas mais altas com luz piscando.
 */
function CenterCity({ variant }: { variant: 'hero' | 'hero-m' }) {
  const c = centerCityPaths(variant);
  return (
    <svg
      className="rw-mountains rw-anim rw-parallax"
      viewBox={`${c.minX} 0 ${c.width} ${c.height}`}
      preserveAspectRatio="xMidYMax slice"
      style={{ height: c.height, bottom: LAYOUT[variant].floor }}
      aria-hidden="true"
      focusable="false"
    >
      {c.layers.map((layer, i) => (
        <g key={i}>
          <path d={layer.fill} style={{ fill: CITY_TONES[i] }} />
          <path
            d={layer.masts}
            style={{
              stroke: CITY_TONES[i],
              strokeWidth: variant === 'hero' ? 1.5 : 1,
              fill: 'none',
            }}
          />
        </g>
      ))}
      {c.beacons.map((p) => (
        <circle
          key={`${p.x}-${p.y}`}
          cx={p.x}
          cy={p.y}
          r={variant === 'hero-m' ? 1.2 : 1.8}
          className="rw-anim rw-beacon"
        />
      ))}
    </svg>
  );
}

function Floor({ variant }: { variant: SceneVariant }) {
  const g = grid(variant);
  return (
    <div className="rw-floor" style={{ height: g.height }}>
      <svg
        className="rw-grid-vertical"
        viewBox={`${g.minX} 0 ${g.viewWidth} ${g.height}`}
        preserveAspectRatio="xMidYMin slice"
        aria-hidden="true"
        focusable="false"
      >
        <g>
          <path d={g.vertical} />
          <path id={`rw-grid-side-${variant}`} d={g.side} />
          {/* lado esquerdo: espelho do direito em torno do centro */}
          <use href={`#rw-grid-side-${variant}`} transform={`matrix(-1 0 0 1 ${g.width} 0)`} />
        </g>
      </svg>
      {g.horizontal.map((line) => (
        <span
          key={line.y}
          className="rw-anim rw-grid-line"
          style={{ top: line.y, '--dy': `${line.dy}px` } as CSSProperties}
        />
      ))}
      <div className="rw-horizon-fog" />
    </div>
  );
}

/** Estrelas cadentes: posição, ângulo e ciclo (múltiplo do token `meteor-cycle`) de cada uma. */
const METEORS = {
  desktop: [
    { top: '10%', left: '12%', angle: 24, len: 180, travel: 520, cycle: 1, delay: 2 },
    { top: '4%', left: '48%', angle: 30, len: 160, travel: 560, cycle: 1.45, delay: 6.5 },
    { top: '16%', left: '80%', angle: 152, len: 170, travel: 500, cycle: 1.9, delay: 11 },
  ],
  mobile: [
    { top: '8%', left: '6%', angle: 28, len: 100, travel: 260, cycle: 1.1, delay: 2.5 },
    { top: '14%', left: '82%', angle: 150, len: 90, travel: 240, cycle: 1.7, delay: 8 },
  ],
} as const;

function ShootingStars({ mobile }: { mobile: boolean }) {
  return (
    <div className="rw-meteors">
      {METEORS[mobile ? 'mobile' : 'desktop'].map((m) => (
        <span
          key={`${m.top}-${m.left}`}
          className="rw-anim rw-meteor"
          style={
            {
              top: m.top,
              left: m.left,
              '--meteor-angle': `${m.angle}deg`,
              '--meteor-len': `${m.len}px`,
              '--meteor-travel': `${m.travel}px`,
              animationDuration: `calc(var(--duration-meteor-cycle) * ${m.cycle})`,
              animationDelay: `${m.delay}s`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

function Layer({ variant, idPrefix }: { variant: SceneVariant; idPrefix: string }) {
  const layout = LAYOUT[variant];
  const id = `${idPrefix}-${variant}`;
  const isMobile = variant.endsWith('-m');
  const [hazeW, hazeH] = layout.haze;
  return (
    <div
      className={cx('rw-layer', `rw-${variant}`, isMobile ? 'md:hidden' : 'max-md:hidden')}
      style={{ '--floor': `${layout.floor}px` } as CSSProperties}
    >
      <div className="rw-sky" />
      {layout.stars && <Stars variant={variant as 'hero' | 'hero-m'} />}
      {layout.stars && <ShootingStars mobile={isMobile} />}
      <div
        className="rw-haze"
        style={{ width: hazeW, height: hazeH, bottom: layout.floor - hazeH / 2 }}
      />
      <Sun variant={variant} id={id} />
      {variant.startsWith('hero') && (
        <div className="rw-glitch" style={{ bottom: layout.floor + (isMobile ? 80 : 126) }}>
          <span className="rw-anim rw-glitch-a" />
          <span className="rw-anim rw-glitch-b" />
        </div>
      )}
      {/* Cidade no centro, na frente do sol; as montanhas (sem o vale) ficam na frente das pontas dela. */}
      {layout.mountains && <CenterCity variant={variant as 'hero' | 'hero-m'} />}
      {layout.mountains && (
        <Mountains variant={variant as 'hero' | 'hero-m'} id={id} valley={false} />
      )}
      <Floor variant={variant} />
      <div className="rw-horizon" style={{ bottom: layout.floor - 1 }} />
    </div>
  );
}

interface Props {
  kind: Kind;
  className?: string;
}

/**
 * Cena retrowave em camadas (céu, estrelas, sol listrado, glitch VHS, montanhas, piso, grid,
 * horizonte, scanlines, vinheta). Decorativa: escondida de tecnologias assistivas.
 */
export function RetrowaveScene({ kind, className }: Props) {
  const variants: SceneVariant[] = kind === 'hero' ? ['hero', 'hero-m'] : ['footer', 'footer-m'];
  return (
    <SceneVisibility className={cx('rw-scene', `rw-kind-${kind}`, className)}>
      {variants.map((variant) => (
        <Layer key={variant} variant={variant} idPrefix={kind} />
      ))}
      <div className="rw-anim rw-scanlines" />
      <div className="rw-vignette" />
    </SceneVisibility>
  );
}
