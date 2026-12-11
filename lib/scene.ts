/**
 * Geometria da cena retrowave — a mesma usada para desenhar os frames v2 no Figma
 * (montanhas wireframe, estrelas determinísticas, grid em perspectiva e listras do sol).
 * Tudo é calculado no build; o navegador só anima transform/opacity.
 */

export type SceneVariant = 'hero' | 'hero-m' | 'footer' | 'footer-m';

type Ridge = ReadonlyArray<readonly [x: number, h: number]>;

interface MountainSpec {
  width: number;
  /** Quanto o desenho se estende para cada lado além do frame do Figma (telas mais largas). */
  bleed: number;
  /** y do horizonte no frame do Figma. */
  horizon: number;
  /** y do topo do SVG de montanhas no frame do Figma. */
  top: number;
  left: Ridge;
  right: Ridge;
  valley: Ridge;
  jitter: number;
}

const MOUNTAINS: Record<'hero' | 'hero-m', MountainSpec> = {
  hero: {
    width: 1440,
    bleed: 1200,
    horizon: 740,
    top: 470,
    jitter: 9,
    left: [[0, 190], [55, 232], [120, 165], [175, 205], [240, 140], [300, 172], [360, 110], [420, 128], [480, 78], [528, 92], [572, 50], [612, 24], [640, 0]],
    right: [[800, 0], [826, 28], [866, 58], [912, 96], [962, 80], [1018, 132], [1078, 114], [1138, 168], [1198, 140], [1262, 202], [1328, 170], [1388, 226], [1440, 196]],
    valley: [[628, 0], [660, 26], [684, 12], [708, 34], [736, 14], [762, 30], [790, 8], [812, 0]],
  },
  'hero-m': {
    width: 390,
    bleed: 300,
    horizon: 730,
    top: 630,
    jitter: 5,
    left: [[0, 70], [25, 88], [50, 60], [78, 52], [100, 28], [122, 10], [136, 0]],
    right: [[254, 0], [268, 12], [290, 30], [315, 55], [340, 48], [365, 82], [390, 66]],
    valley: [[140, 0], [155, 12], [168, 6], [180, 16], [195, 6], [210, 14], [225, 5], [250, 0]],
  },
};

export interface MountainPaths {
  /** x mínimo do viewBox (negativo: o desenho se estende à esquerda do frame do Figma). */
  minX: number;
  width: number;
  height: number;
  fill: string[];
  valley: string;
  dim: string;
  bright: string;
}

/**
 * Prolonga uma cordilheira para fora do frame com o mesmo ritmo de picos (determinístico).
 * Assim, em telas mais largas que o frame, o `slice` do SVG corta só as laterais e nunca o topo.
 */
function extendRidge(from: number, to: number, step: number, spec: MountainSpec, seed: number): Ridge {
  const maxH = spec.horizon - spec.top - 8;
  const base = maxH * 0.68;
  const amp = maxH * 0.18;
  const out: [number, number][] = [];
  for (let x = from, k = 0; from < to ? x <= to : x >= to; x += from < to ? step : -step, k++) {
    const h = base + amp * Math.sin(k * 1.7 + seed) + amp * 0.6 * Math.sin(k * 0.63 + seed * 2);
    out.push([x, Math.round(Math.min(maxH, Math.max(maxH * 0.4, h)))]);
  }
  return out;
}

function mesh(ridge: Ridge, horizon: number, top: number, jitter: number) {
  const points = ridge.map(([x, h], i) =>
    [0, 1, 2, 3].map((r) => {
      const y = horizon - h + h * (r / 3);
      const j = (r === 1 || r === 2) && h > 20 ? ((i + r) % 2 ? jitter : -jitter) : 0;
      return [x + j, y - top] as const;
    }),
  );
  let bright = '';
  let dim = '';
  const seg = (a: readonly [number, number], b: readonly [number, number]) => `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`;
  for (let i = 0; i < points.length; i++) {
    const col = points[i]!;
    for (let r = 0; r < 3; r++) dim += seg(col[r]!, col[r + 1]!);
    const next = points[i + 1];
    if (next) {
      bright += seg(col[0]!, next[0]!);
      for (let r = 1; r < 3; r++) dim += seg(col[r]!, next[r]!);
      for (let r = 0; r < 3; r++) dim += seg(col[r]!, next[r + 1]!);
    }
  }
  return { bright, dim };
}

function silhouette(ridge: Ridge, horizon: number, top: number) {
  const first = ridge[0]!;
  const last = ridge[ridge.length - 1]!;
  return `M${first[0]} ${horizon - top}${ridge.map(([x, h]) => `L${x} ${horizon - h - top}`).join('')}L${last[0]} ${horizon - top}Z`;
}

export function mountainPaths(variant: 'hero' | 'hero-m'): MountainPaths {
  const m = MOUNTAINS[variant];
  const step = variant === 'hero' ? 60 : 25;
  // Trecho central = frame do Figma, sem alterações; as pontas são prolongadas para fora dele.
  const leftRidge: Ridge = [...[...extendRidge(-step, -m.bleed, step, m, 1)].reverse(), ...m.left];
  const rightRidge: Ridge = [...m.right, ...extendRidge(m.width + step, m.width + m.bleed, step, m, 4)];
  const left = mesh(leftRidge, m.horizon, m.top, m.jitter);
  const right = mesh(rightRidge, m.horizon, m.top, m.jitter);
  return {
    minX: -m.bleed,
    width: m.width + 2 * m.bleed,
    height: m.horizon - m.top,
    fill: [silhouette(leftRidge, m.horizon, m.top), silhouette(rightRidge, m.horizon, m.top)],
    valley: silhouette(m.valley, m.horizon, m.top),
    dim: left.dim + right.dim,
    bright: left.bright + right.bright,
  };
}

export interface Star {
  x: number;
  y: number;
  r: number;
  tint: boolean;
  opacity: number;
  group: 0 | 1 | 2;
}

/** Estrelas com o mesmo gerador pseudoaleatório (Park–Miller) usado no Figma. */
export function stars(variant: 'hero' | 'hero-m'): { width: number; height: number; items: Star[] } {
  const desktop = variant === 'hero';
  let seed = desktop ? 11 : 23;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const width = desktop ? 1440 : 390;
  const height = desktop ? 900 : 760;
  const count = desktop ? 140 : 70;
  const items: Star[] = [];
  for (let i = 0; i < count; i++) {
    const d = desktop ? (rnd() < 0.15 ? 3.2 : rnd() < 0.5 ? 2.2 : 1.5) : rnd() < 0.15 ? 2.8 : 1.7;
    const x = Math.round(rnd() * width);
    const y = Math.round(Math.pow(rnd(), desktop ? 1.25 : 1.2) * height);
    const tint = rnd() < 0.22;
    const opacity = Number((0.45 + rnd() * 0.55).toFixed(2));
    items.push({ x, y, r: d / 2, tint, opacity, group: (i % 3) as 0 | 1 | 2 });
  }
  return { width, height, items };
}

export interface GridSpec {
  /** x mínimo do viewBox (negativo: o piso se estende além do frame do Figma, para telas largas). */
  minX: number;
  /** Largura do viewBox (frame + extensões laterais). */
  viewWidth: number;
  width: number;
  /** Altura do piso (do horizonte à base). */
  height: number;
  /** Linhas de perspectiva que saem do ponto de fuga. */
  vertical: string;
  /**
   * Linhas laterais extras do lado direito (só fazem sentido com o viewBox estendido, em telas
   * largas). O lado esquerdo é o espelho (`<use>`), para não dobrar o tamanho do HTML.
   */
  side: string;
  /** Linhas horizontais: posição e deslocamento até a posição da próxima (loop sem salto). */
  horizontal: Array<{ y: number; dy: number }>;
}

const GRID = {
  hero: { width: 1440, height: 220, spacing: 112, range: 22, n: 11, bleed: 1200 },
  'hero-m': { width: 390, height: 114, spacing: 52, range: 14, n: 9, bleed: 300 },
  footer: { width: 1440, height: 130, spacing: 112, range: 22, n: 9, bleed: 1200 },
  'footer-m': { width: 390, height: 120, spacing: 52, range: 14, n: 9, bleed: 300 },
} as const;

/** Espaçamento mínimo (px do viewBox) entre as linhas laterais extras perto do horizonte. */
const SIDE_MIN_GAP = { desktop: 10, mobile: 7 } as const;

export function grid(variant: SceneVariant): GridSpec {
  const g = GRID[variant];
  const cx = g.width / 2;
  const at = (k: number) => Number((g.height * Math.pow(k / g.n, 2)).toFixed(2));
  let vertical = '';
  for (let k = -g.range; k <= g.range; k++) vertical += `M${cx} 0L${cx + k * g.spacing} ${g.height}`;
  let side = '';
  // Linhas extras para as laterais em telas largas. Não saem do ponto de fuga (embolariam no centro):
  // cada uma começa na altura em que o espaço entre as vizinhas chega a SIDE_MIN_GAP, como um mipmap
  // (ímpares mais abaixo; múltiplos de 2, 4, 8… cada vez mais perto do horizonte), até logo acima da
  // primeira linha horizontal. Assim o quadriculado chega ao horizonte sem milhares de linhas.
  const minGap = SIDE_MIN_GAP[variant.endsWith('-m') ? 'mobile' : 'desktop'];
  const tMin = (at(2) / g.height) * 0.8;
  const reach = cx + g.bleed;
  const kMax = Math.ceil(reach / (g.spacing * tMin));
  for (let k = g.range + 1; k <= kMax; k++) {
    let level = 1;
    while (k % (level * 2) === 0) level *= 2;
    const tStart = Math.max(tMin, minGap / (g.spacing * level));
    const tEnd = Math.min(1, reach / (k * g.spacing));
    if (tStart >= tEnd) continue;
    const y0 = Number((g.height * tStart).toFixed(1));
    const y1 = Number((g.height * tEnd).toFixed(1));
    side += `M${Math.round(cx + k * g.spacing * tStart)} ${y0}L${Math.round(cx + k * g.spacing * tEnd)} ${y1}`;
  }
  const horizontal = [];
  for (let k = 2; k <= g.n; k++) horizontal.push({ y: at(k), dy: Number((at(k + 1) - at(k)).toFixed(2)) });
  return { minX: -g.bleed, viewWidth: g.width + 2 * g.bleed, width: g.width, height: g.height, vertical, side, horizontal };
}

export interface SunSpec {
  size: number;
  /** Parte visível acima do horizonte. */
  visible: number;
  /** Listras: posição (a partir do topo do sol), altura e a transformação até a listra anterior. */
  stripes: Array<{ y: number; h: number; dy: number; sy: number }>;
  stops: ReadonlyArray<readonly [offset: number, token: string]>;
}

const SUN_STRIPES: Record<SceneVariant, { size: number; visible: number; bands: ReadonlyArray<readonly [number, number]> }> = {
  // A primeira faixa (altura 0) é o destino da listra que some no topo.
  hero: { size: 350, visible: 185, bands: [[66, 0], [84, 2], [104, 3], [122, 4], [138, 5], [152, 6], [165, 7], [177, 9], [189, 10]] },
  'hero-m': { size: 220, visible: 120, bands: [[40, 0], [52, 2], [65, 2], [77, 3], [88, 4], [98, 4], [107, 5], [115, 6], [123, 7]] },
  footer: { size: 260, visible: 130, bands: [[50, 0], [66, 2], [82, 3], [96, 4], [108, 5], [118, 6], [126, 8], [134, 9]] },
  'footer-m': { size: 160, visible: 80, bands: [[30, 0], [40, 2], [50, 2], [59, 3], [67, 3], [74, 4], [79, 5], [84, 6]] },
};

const HERO_STOPS = [
  [0, 'scene-sun-light'],
  [0.16, 'sun-yellow'],
  [0.3, 'sun-orange'],
  [0.44, 'sun-pink'],
  [0.56, 'scene-sun-violet'],
  [1, 'neon-purple'],
] as const;

const FOOTER_STOPS = [
  [0, 'scene-sun-light'],
  [0.2, 'sun-yellow'],
  [0.34, 'sun-orange'],
  [0.5, 'sun-pink'],
  [1, 'neon-purple'],
] as const;

export function sun(variant: SceneVariant): SunSpec {
  const s = SUN_STRIPES[variant];
  const stripes = [];
  for (let i = 1; i < s.bands.length; i++) {
    const [y, h] = s.bands[i]!;
    const [py, ph] = s.bands[i - 1]!;
    stripes.push({ y, h, dy: py - y, sy: Number((ph / h).toFixed(3)) });
  }
  return {
    size: s.size,
    visible: s.visible,
    stripes,
    stops: variant.startsWith('hero') ? HERO_STOPS : FOOTER_STOPS,
  };
}

/* ------------------------------------------------------------------ */
/* Cidade central: silhuetas na frente do sol, entre as montanhas       */
/* ------------------------------------------------------------------ */

export interface CityLayer {
  /** Silhuetas (corpo, degraus e topos pontiagudos). */
  fill: string;
  /** Antenas (traço na mesma cor da camada). */
  masts: string;
}

export interface CenterCity {
  minX: number;
  width: number;
  height: number;
  /** Camadas de trás para a frente: rosada, roxa e escura. */
  layers: [CityLayer, CityLayer, CityLayer];
  /** Luzes piscando no topo das antenas mais altas. */
  beacons: Array<{ x: number; y: number }>;
}

const CENTER_CITY: Record<'hero' | 'hero-m', { span: [number, number]; minW: number; maxW: number; seed: number }> = {
  hero: { span: [520, 920], minW: 16, maxW: 38, seed: 5 },
  'hero-m': { span: [92, 298], minW: 7, maxW: 17, seed: 3 },
};

/**
 * Skyline central (composição clássica synthwave): três camadas de silhuetas recortadas contra o sol,
 * mais altas no centro (até ~75% da parte visível do sol) e baixas nas pontas, onde as encostas das
 * montanhas ficam na frente. Usa o mesmo enquadramento (viewBox) das montanhas para alinhar.
 */
export function centerCityPaths(variant: 'hero' | 'hero-m'): CenterCity {
  const c = CENTER_CITY[variant];
  const frame = mountainPaths(variant);
  const sunVisible = SUN_STRIPES[variant].visible;
  const H = Math.round(sunVisible * 0.82);
  const maxH = sunVisible * 0.75;
  let seed = c.seed;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const r1 = (n: number) => Math.round(n * 10) / 10;
  const [s0, s1] = c.span;
  const cx = (s0 + s1) / 2;
  const half = (s1 - s0) / 2;
  const bell = (x: number) => Math.max(0, 1 - ((x - cx) / half) ** 2);
  const beacons: CenterCity['beacons'] = [];

  const layer = (o: { widthScale: number; heightScale: number; steps: number; spires: number; antennas: number; beacons: boolean }) => {
    let fill = '';
    let masts = '';
    for (let x = s0 + Math.round(rnd() * c.minW); x < s1; ) {
      const w = Math.round((c.minW + rnd() * (c.maxW - c.minW)) * o.widthScale);
      const mid = x + w / 2;
      const h = Math.round(Math.min(H - 6, maxH * o.heightScale * (0.28 + 0.72 * bell(mid)) * (0.78 + 0.22 * rnd())));
      const top = H - h;
      fill += `M${x} ${H}V${top}H${x + w}V${H}Z`;
      let roofTop = top;
      const shape = rnd();
      if (shape < o.spires && w > c.minW) {
        const apex = Math.round(Math.min(top - 2, h * (0.12 + rnd() * 0.1)));
        fill += `M${x} ${top}L${r1(x + w / 2)} ${top - apex}L${x + w} ${top}Z`;
        roofTop = top - apex;
      } else if (shape < o.spires + o.steps && w > c.minW * 1.2) {
        const sw = Math.round(w * (0.45 + rnd() * 0.25));
        const sx = x + Math.round((w - sw) * (0.2 + rnd() * 0.6));
        const ext = Math.round(Math.min(top - 2, h * (0.1 + rnd() * 0.12)));
        fill += `M${sx} ${top}V${top - ext}H${sx + sw}V${top}Z`;
        roofTop = top - ext;
      }
      if (h > maxH * o.heightScale * 0.6 && rnd() < o.antennas) {
        const ax = r1(x + w * (0.3 + rnd() * 0.4));
        const len = Math.round(Math.min(roofTop - 1, h * (0.12 + rnd() * 0.12)));
        if (len > 2) {
          masts += `M${ax} ${roofTop}V${roofTop - len}`;
          if (o.beacons && rnd() < 0.6) beacons.push({ x: ax, y: roofTop - len });
        }
      }
      x += w;
    }
    return { fill, masts };
  };

  const back = layer({ widthScale: 1.25, heightScale: 1, steps: 0.3, spires: 0.08, antennas: 0.45, beacons: true });
  const mid = layer({ widthScale: 1, heightScale: 0.74, steps: 0.28, spires: 0.12, antennas: 0.25, beacons: false });
  const front = layer({ widthScale: 0.85, heightScale: 0.46, steps: 0.2, spires: 0.16, antennas: 0.1, beacons: false });
  return { minX: frame.minX, width: frame.width, height: H, layers: [back, mid, front], beacons };
}
