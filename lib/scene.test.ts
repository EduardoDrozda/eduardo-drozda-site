import { grid, mountainPaths, stars, sun } from './scene';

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
});
