import { centerCityPaths, grid, mountainPaths, stars, sun } from './scene';

describe('cena retrowave', () => {
  it.each(['hero', 'hero-m', 'footer', 'footer-m'] as const)('grid %s: cada linha termina onde começa a seguinte (loop sem salto)', (v) => {
    const g = grid(v);
    for (let i = 0; i < g.horizontal.length - 1; i++) {
      const line = g.horizontal[i]!;
      expect(line.y + line.dy).toBeCloseTo(g.horizontal[i + 1]!.y, 1);
    }
    expect(g.horizontal.at(-1)!.y).toBeCloseTo(g.height, 1);
  });

  it.each(['hero', 'hero-m', 'footer', 'footer-m'] as const)('sol %s: cada listra vira a anterior (posição e espessura)', (v) => {
    const s = sun(v);
    const bands = [{ y: s.stripes[0]!.y + s.stripes[0]!.dy, h: s.stripes[0]!.h * s.stripes[0]!.sy }, ...s.stripes];
    for (let i = 1; i < bands.length; i++) {
      const stripe = s.stripes[i - 1]!;
      expect(stripe.y + stripe.dy).toBeCloseTo(bands[i - 1]!.y, 5);
      expect(stripe.h * stripe.sy).toBeCloseTo(bands[i - 1]!.h, 1);
    }
    // a primeira listra some (espessura 0) no topo
    expect(s.stripes[0]!.sy).toBe(0);
  });

  it('estrelas são determinísticas (mesmo resultado a cada build)', () => {
    expect(stars('hero')).toEqual(stars('hero'));
    expect(stars('hero').items).toHaveLength(140);
    expect(stars('hero-m').items).toHaveLength(70);
  });

  it('montanhas geram silhuetas e wireframe', () => {
    const m = mountainPaths('hero');
    // frame do Figma (1440) + 1200 de cada lado: sem cortar o topo em telas de até 3840 px
    expect(m).toMatchObject({ minX: -1200, width: 3840, height: 270 });
    expect(mountainPaths('hero-m')).toMatchObject({ minX: -300, width: 990, height: 100 });
    // o trecho central continua idêntico ao do Figma (começa no pico x=0, h=190)
    expect(m.fill[0]).toContain('L0 80');
    expect(m.fill).toHaveLength(2);
    expect(m.bright.length).toBeGreaterThan(0);
    expect(m.dim.length).toBeGreaterThan(m.bright.length);
  });

  it.each(['hero', 'hero-m'] as const)('cidade central %s: determinística, alinhada às montanhas e na frente do sol', (v) => {
    const c = centerCityPaths(v);
    expect(c).toEqual(centerCityPaths(v));
    expect({ minX: c.minX, width: c.width }).toEqual({ minX: mountainPaths(v).minX, width: mountainPaths(v).width });
    // mais baixa que a parte visível do sol (o topo do sol continua aparecendo)
    expect(c.height).toBeLessThan(sun(v).visible);
    for (const layer of c.layers) {
      expect(layer.fill.length).toBeGreaterThan(50);
      const nums = layer.fill.match(/-?\d+(\.\d+)?/g)!.map(Number);
      expect(Math.min(...nums)).toBeGreaterThanOrEqual(0);
    }
    // centrada no sol: o x médio dos prédios fica no meio do frame
    const xs = [...c.layers[0].fill.matchAll(/M(\d+) /g)].map((m) => Number(m[1]));
    const center = (Math.min(...xs) + Math.max(...xs)) / 2;
    expect(Math.abs(center - (v === 'hero' ? 720 : 195))).toBeLessThan(v === 'hero' ? 40 : 15);
  });
});
