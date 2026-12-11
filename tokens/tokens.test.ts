import source from './retrowave.tokens.json';
import snapshot from './figma.snapshot.json';
import { tokens } from './tokens.generated';

type Node = Record<string, unknown>;

function get(path: string[]): Node | undefined {
  let cur: unknown = source;
  for (const key of path) {
    if (!cur || typeof cur !== 'object') return undefined;
    cur = (cur as Node)[key];
  }
  return cur as Node | undefined;
}

const weightByStyle: Record<string, number> = { Regular: 400, Medium: 500, SemiBold: 600, Bold: 700, Black: 900 };
const familyRef: Record<string, string> = {
  Orbitron: '{font.family.display}',
  'Space Grotesk': '{font.family.body}',
  'Source Code Pro': '{font.family.mono}',
};
const weightRef: Record<number, string> = {
  400: '{font.weight.regular}',
  500: '{font.weight.medium}',
  600: '{font.weight.semibold}',
  700: '{font.weight.bold}',
  900: '{font.weight.black}',
};

describe('design tokens x Figma', () => {
  it('representa todas as cores da coleção Retrowave v2 com o mesmo valor', () => {
    for (const [name, hex] of Object.entries(snapshot.colors)) {
      const token = get(['color', ...name.split('/')]);
      expect(token, name).toBeDefined();
      expect(String(token?.$value).toUpperCase(), name).toBe(hex.toUpperCase());
    }
  });

  it('representa todos os estilos de texto do Figma com as mesmas propriedades', () => {
    for (const style of snapshot.textStyles) {
      const path = ['typography', ...style.name.toLowerCase().split('/')];
      const token = get(path);
      expect(token, style.name).toBeDefined();
      const value = token?.$value as Node;
      // Títulos (Display, exceto métricas): a Orbitron do Figma virou VCR OSD Mono (peso único) por decisão do Eduardo.
      const isTitle = style.family === 'Orbitron' && !/metric/i.test(style.name);
      expect(value.fontFamily, style.name).toBe(isTitle ? '{font.family.title}' : familyRef[style.family]);
      expect(value.fontWeight, style.name).toBe(isTitle ? weightRef[400] : weightRef[weightByStyle[style.style]!]);
      expect(value.fontSize, style.name).toBe(`${style.size}px`);
      expect(Math.round(Number(value.lineHeight) * 100), style.name).toBe(style.lineHeight);
      expect(value.letterSpacing, style.name).toBe(`${style.letterSpacing}px`);
      const ext = (token?.$extensions as { figma: { style: string; textCase: string } }).figma;
      expect(ext.style).toBe(style.name);
      expect(ext.textCase).toBe(style.textCase);
    }
  });

  it('usa a VCR OSD Mono servida pelo site nos títulos e a Orbitron nas métricas', () => {
    expect(tokens.font['family-title']).toMatch(/^var\(--font-vcr\), 'VCR OSD Mono'/);
    expect(tokens.font['family-display']).toMatch(/^var\(--font-orbitron\), Orbitron/);
  });

  it('respeita os tamanhos mínimos de leitura', () => {
    for (const [name, value] of Object.entries(tokens.typography)) {
      const size = parseFloat((value as { fontSize: string }).fontSize);
      if (name.startsWith('mono')) expect(size, name).toBeGreaterThanOrEqual(12);
      if (name.startsWith('body')) expect(size, name).toBeGreaterThanOrEqual(14);
    }
  });
});

describe('design tokens de fundação', () => {
  it('define spacing, radius, shadow, motion e breakpoint', () => {
    for (const category of ['spacing', 'radius', 'shadow', 'motion', 'breakpoint']) {
      expect(Object.keys((source as Node)[category] as Node).length, category).toBeGreaterThan(0);
    }
  });

  it('cobre as durações da motion spec do fundo retrowave', () => {
    const required = [
      'grid-cycle',
      'sun-stripes',
      'sun-glow',
      'star-twinkle-min',
      'star-twinkle-max',
      'glitch-flash',
      'glitch-cycle',
      'scanline-roll',
      'ticker',
      'pulse',
    ];
    for (const key of required) expect(tokens.motion[`duration-${key}` as keyof typeof tokens.motion], key).toBeDefined();
  });

  it('usa os breakpoints dos frames (390, 768, 1024, 1440)', () => {
    expect(tokens.breakpoint).toMatchObject({ 'mobile-frame': '390px', md: '768px', lg: '1024px', xl: '1440px' });
  });
});
