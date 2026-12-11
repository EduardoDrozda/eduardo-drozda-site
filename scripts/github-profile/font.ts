/**
 * Leitor mínimo de TrueType (glyf) para converter texto em contornos SVG.
 *
 * Imagens do README do GitHub são SVGs servidos como <img>: não carregam fontes externas. Com o
 * texto virando <path>, o nome em VCR OSD Mono e os textos em Space Grotesk saem iguais em
 * qualquer navegador, sem embutir a fonte inteira em cada arquivo.
 * Suporta cmap 4/12, glifos simples e compostos. Sem kerning nem ligaduras (irrelevante aqui).
 */
import { readFileSync } from 'node:fs';

type Point = { x: number; y: number; on: boolean };

/** Arredonda para décimos (precisão de sobra para texto de 10 px para cima). */
const round = (n: number) => Math.round(n * 10) / 10;

/** Número compacto para path: sem zero à esquerda (".5", "-.5"). */
const num = (n: number) => {
  const r = Math.round(n * 10) / 10;
  if (r === 0) return '0';
  return String(r).replace(/^(-?)0\./, '$1.');
};

/**
 * Junta os números de um comando de path com o menor separador possível: "-" já separa, e ".5"
 * depois de um número que já tem ponto também ("1.5.5" = 1.5 e .5).
 */
const join = (values: number[]) => {
  let out = '';
  let prev = '';
  for (const v of values.map(num)) {
    const glued = v.startsWith('-') || (v.startsWith('.') && prev.includes('.'));
    out += (out && !glued ? ' ' : '') + v;
    prev = v;
  }
  return out;
};

export class Font {
  private readonly view: DataView;
  private readonly tables = new Map<string, number>();
  private readonly cmap = new Map<number, number>();
  private readonly advances: number[] = [];
  private readonly loca: number[] = [];
  readonly unitsPerEm: number;
  readonly ascender: number;
  readonly descender: number;
  /** Altura das maiúsculas (unidades da fonte), medida no glifo "H". */
  readonly capHeight: number;

  constructor(path: string) {
    const buf = readFileSync(path);
    this.view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
    const v = this.view;
    const count = v.getUint16(4);
    for (let i = 0; i < count; i++) {
      const rec = 12 + i * 16;
      const tag = String.fromCharCode(
        v.getUint8(rec),
        v.getUint8(rec + 1),
        v.getUint8(rec + 2),
        v.getUint8(rec + 3),
      );
      this.tables.set(tag, v.getUint32(rec + 8));
    }
    const head = this.table('head');
    this.unitsPerEm = v.getUint16(head + 18);
    const longLoca = v.getInt16(head + 50) === 1;
    const hhea = this.table('hhea');
    this.ascender = v.getInt16(hhea + 4);
    this.descender = v.getInt16(hhea + 6);
    const metrics = v.getUint16(hhea + 34);
    const glyphs = v.getUint16(this.table('maxp') + 4);

    const hmtx = this.table('hmtx');
    for (let g = 0; g < glyphs; g++) {
      this.advances.push(v.getUint16(hmtx + Math.min(g, metrics - 1) * 4));
    }
    const loca = this.table('loca');
    for (let g = 0; g <= glyphs; g++) {
      this.loca.push(longLoca ? v.getUint32(loca + g * 4) : v.getUint16(loca + g * 2) * 2);
    }
    this.readCmap();
    const h = this.contours(this.glyph('H'));
    this.capHeight = Math.max(...h.flat().map((p) => p.y), 0);
  }

  private table(tag: string) {
    const offset = this.tables.get(tag);
    if (offset === undefined) throw new Error(`Tabela ${tag} ausente`);
    return offset;
  }

  private readCmap() {
    const v = this.view;
    const base = this.table('cmap');
    const subtables: Array<{ platform: number; encoding: number; offset: number }> = [];
    for (let i = 0; i < v.getUint16(base + 2); i++) {
      const rec = base + 4 + i * 8;
      subtables.push({
        platform: v.getUint16(rec),
        encoding: v.getUint16(rec + 2),
        offset: base + v.getUint32(rec + 4),
      });
    }
    const pick =
      subtables.find((s) => v.getUint16(s.offset) === 12) ??
      subtables.find((s) => s.platform === 3 && s.encoding === 1) ??
      subtables.find((s) => s.platform === 0);
    if (!pick) throw new Error('cmap sem subtabela Unicode');
    const at = pick.offset;
    if (v.getUint16(at) === 12) {
      const groups = v.getUint32(at + 12);
      for (let i = 0; i < groups; i++) {
        const g = at + 16 + i * 12;
        const start = v.getUint32(g);
        const end = v.getUint32(g + 4);
        const glyph = v.getUint32(g + 8);
        for (let c = start; c <= end && c < 0x30000; c++) this.cmap.set(c, glyph + (c - start));
      }
      return;
    }
    const segs = v.getUint16(at + 6) / 2;
    const ends = at + 14;
    const starts = ends + segs * 2 + 2;
    const deltas = starts + segs * 2;
    const ranges = deltas + segs * 2;
    for (let i = 0; i < segs; i++) {
      const start = v.getUint16(starts + i * 2);
      const end = v.getUint16(ends + i * 2);
      const delta = v.getInt16(deltas + i * 2);
      const rangeAt = ranges + i * 2;
      const range = v.getUint16(rangeAt);
      for (let c = start; c <= end && c !== 0xffff; c++) {
        let g = 0;
        if (range === 0) g = (c + delta) & 0xffff;
        else {
          g = v.getUint16(rangeAt + range + (c - start) * 2);
          if (g !== 0) g = (g + delta) & 0xffff;
        }
        if (g) this.cmap.set(c, g);
      }
    }
  }

  has(char: string) {
    return this.cmap.has(char.codePointAt(0)!);
  }

  private glyph(char: string) {
    return this.cmap.get(char.codePointAt(0)!) ?? 0;
  }

  /** Contornos do glifo em unidades da fonte (y para cima). */
  private contours(glyph: number): Point[][] {
    const v = this.view;
    const start = this.loca[glyph]!;
    if (start === this.loca[glyph + 1]) return [];
    const at = this.table('glyf') + start;
    const count = v.getInt16(at);
    if (count < 0) return this.composite(at + 10);

    const endPts: number[] = [];
    for (let i = 0; i < count; i++) endPts.push(v.getUint16(at + 10 + i * 2));
    const total = (endPts.at(-1) ?? -1) + 1;
    let p = at + 10 + count * 2;
    p += 2 + v.getUint16(p);
    const flags: number[] = [];
    while (flags.length < total) {
      const f = v.getUint8(p++);
      flags.push(f);
      if (f & 8) for (let r = v.getUint8(p++); r > 0; r--) flags.push(f);
    }
    const read = (short: number, same: number) => {
      const out: number[] = [];
      let value = 0;
      for (const f of flags) {
        if (f & short) {
          const d = v.getUint8(p++);
          value += f & same ? d : -d;
        } else if (!(f & same)) {
          value += v.getInt16(p);
          p += 2;
        }
        out.push(value);
      }
      return out;
    };
    const xs = read(2, 16);
    const ys = read(4, 32);
    const result: Point[][] = [];
    let first = 0;
    for (const end of endPts) {
      const contour: Point[] = [];
      for (let i = first; i <= end; i++)
        contour.push({ x: xs[i]!, y: ys[i]!, on: (flags[i]! & 1) === 1 });
      result.push(contour);
      first = end + 1;
    }
    return result;
  }

  private composite(at: number): Point[][] {
    const v = this.view;
    const out: Point[][] = [];
    let p = at;
    for (;;) {
      const flags = v.getUint16(p);
      const glyph = v.getUint16(p + 2);
      p += 4;
      let dx = 0;
      let dy = 0;
      if (flags & 1) {
        dx = v.getInt16(p);
        dy = v.getInt16(p + 2);
        p += 4;
      } else {
        dx = v.getInt8(p);
        dy = v.getInt8(p + 1);
        p += 2;
      }
      const f2 = (o: number) => v.getInt16(o) / 16384;
      let [a, b, c, d] = [1, 0, 0, 1];
      if (flags & 8) {
        a = d = f2(p);
        p += 2;
      } else if (flags & 0x40) {
        a = f2(p);
        d = f2(p + 2);
        p += 4;
      } else if (flags & 0x80) {
        [a, b, c, d] = [f2(p), f2(p + 2), f2(p + 4), f2(p + 6)];
        p += 8;
      }
      if (!(flags & 2)) dx = dy = 0; // pontos ancorados: não usados pelas fontes do site
      for (const contour of this.contours(glyph)) {
        out.push(
          contour.map((pt) => ({
            x: a * pt.x + c * pt.y + dx,
            y: b * pt.x + d * pt.y + dy,
            on: pt.on,
          })),
        );
      }
      if (!(flags & 0x20)) break;
    }
    return out;
  }

  /**
   * Path SVG do glifo com a linha de base em (x, y) e o tamanho em px. Coordenadas relativas
   * calculadas sobre valores já arredondados (sem acúmulo de erro), para arquivos menores.
   */
  private glyphPath(char: string, x: number, y: number, size: number) {
    const s = size / this.unitsPerEm;
    const X = (u: number) => round(x + u * s);
    const Y = (u: number) => round(y - u * s);
    let d = '';
    for (const contour of this.contours(this.glyph(char))) {
      if (contour.length === 0) continue;
      const pts = contour;
      const mid = (a: Point, b: Point): Point => ({
        x: (a.x + b.x) / 2,
        y: (a.y + b.y) / 2,
        on: true,
      });
      const firstOn = pts.findIndex((pt) => pt.on);
      const start = firstOn >= 0 ? pts[firstOn]! : mid(pts[0]!, pts[1] ?? pts[0]!);
      const ordered =
        firstOn >= 0
          ? [...pts.slice(firstOn + 1), ...pts.slice(0, firstOn)]
          : [...pts.slice(1), pts[0]!];
      let cx = X(start.x);
      let cy = Y(start.y);
      d += `M${join([cx, cy])}`;
      const lineTo = (p: Point) => {
        const [px, py] = [X(p.x), Y(p.y)];
        if (px === cx && py === cy) return;
        d +=
          px === cx
            ? `v${num(round(py - cy))}`
            : py === cy
              ? `h${num(round(px - cx))}`
              : `l${join([round(px - cx), round(py - cy)])}`;
        [cx, cy] = [px, py];
      };
      const quadTo = (c: Point, p: Point) => {
        const [qx, qy, px, py] = [X(c.x), Y(c.y), X(p.x), Y(p.y)];
        d += `q${join([round(qx - cx), round(qy - cy), round(px - cx), round(py - cy)])}`;
        [cx, cy] = [px, py];
      };
      let control: Point | null = null;
      for (const pt of [...ordered, start]) {
        if (pt.on) {
          if (control) quadTo(control, pt);
          else lineTo(pt);
          control = null;
        } else if (control) {
          quadTo(control, mid(control, pt));
          control = pt;
        } else control = pt;
      }
      d += 'z';
    }
    return d;
  }

  advance(char: string, size: number) {
    return (this.advances[this.glyph(char)] ?? 0) * (size / this.unitsPerEm);
  }

  /** Largura do texto (px), com o espaçamento entre letras aplicado entre os caracteres. */
  measure(text: string, size: number, tracking = 0) {
    const chars = [...text];
    return (
      chars.reduce((w, ch) => w + this.advance(ch, size), 0) +
      tracking * Math.max(0, chars.length - 1)
    );
  }

  /**
   * Texto como path. `anchor` alinha pelo início, meio ou fim (como text-anchor);
   * retorna também a largura para compor outros elementos ao lado.
   */
  text(
    text: string,
    o: {
      x: number;
      y: number;
      size: number;
      tracking?: number;
      anchor?: 'start' | 'middle' | 'end';
    },
  ) {
    const tracking = o.tracking ?? 0;
    const width = this.measure(text, o.size, tracking);
    let x = o.anchor === 'middle' ? o.x - width / 2 : o.anchor === 'end' ? o.x - width : o.x;
    let d = '';
    for (const ch of text) {
      if (!this.has(ch) && ch !== ' ')
        throw new Error(`Glifo ausente: "${ch}" (U+${ch.codePointAt(0)!.toString(16)})`);
      d += this.glyphPath(ch, x, o.y, o.size);
      x += this.advance(ch, o.size) + tracking;
    }
    return {
      d,
      width,
      start: o.anchor === 'middle' ? o.x - width / 2 : o.anchor === 'end' ? o.x - width : o.x,
    };
  }

  /** Quebra o texto em linhas que cabem em `maxWidth`. */
  wrap(text: string, size: number, maxWidth: number, tracking = 0) {
    const lines: string[] = [];
    let line = '';
    for (const word of text.split(/\s+/)) {
      const next = line ? `${line} ${word}` : word;
      if (line && this.measure(next, size, tracking) > maxWidth) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    if (line) lines.push(line);
    return lines;
  }
}
