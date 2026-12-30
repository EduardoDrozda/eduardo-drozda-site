import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import {
  getEducation,
  getExperiences,
  getMetrics,
  getProfile,
  getProjects,
  rawContent,
} from './index';
import { isLocalized, localize, type Localized } from './types';
import { experiences } from './experience';

// @ts-expect-error — a tradução em inglês é obrigatória.
const missingEnglish: Localized<string> = { 'pt-BR': 'só português' };
void missingEnglish;

function walk(value: unknown, at: string, visit: (v: unknown, at: string) => void) {
  visit(value, at);
  if (Array.isArray(value)) value.forEach((v, i) => walk(v, `${at}[${i}]`, visit));
  else if (value && typeof value === 'object')
    for (const [k, v] of Object.entries(value)) walk(v, `${at}.${k}`, visit);
}

describe('paridade de idiomas', () => {
  it('todo campo traduzível tem pt-BR e en não vazios, com listas do mesmo tamanho', () => {
    const problems: string[] = [];
    walk(rawContent, 'content', (v, at) => {
      if (!isLocalized(v)) return;
      const { 'pt-BR': pt, en } = v as Localized<unknown>;
      if (typeof pt === 'string' && (!pt.trim() || typeof en !== 'string' || !en.trim())) problems.push(at);
      if (Array.isArray(pt) && (!Array.isArray(en) || pt.length !== en.length)) problems.push(at);
    });
    expect(problems).toEqual([]);
  });

  it('localize remove todos os níveis traduzíveis', () => {
    const resolved = localize({ a: { 'pt-BR': 'x', en: 'y' }, b: [{ 'pt-BR': 1, en: 2 }] }, 'en');
    expect(resolved).toEqual({ a: 'y', b: [2] });
  });
});

describe('perfil e identidade', () => {
  it('usa o título com posicionamento em .NET nos dois idiomas', () => {
    expect(getProfile('pt-BR').headline).toBe('Desenvolvedor Full Stack Sênior | .NET, C#, Node.js e Angular');
    expect(getProfile('en').headline).toBe('Senior Full-Stack Software Engineer | .NET, C#, Node.js and Angular');
  });

  it('tem exatamente as 3 métricas, nesta ordem', () => {
    expect(getMetrics('pt-BR').map((m) => m.value)).toEqual(['10+', '7', '50M+']);
    expect(getMetrics('en').map((m) => m.label)).toEqual(['Years of experience', 'Companies', 'Users impacted']);
  });

  it('expõe um único email público em todo o conteúdo', () => {
    // O placeholder do campo de email do formulário é um exemplo, não um contato.
    const { form, ...contact } = rawContent.ui.sections.contact;
    const placeholders = [form.emailPlaceholder['pt-BR'], form.emailPlaceholder.en];
    const content = { ...rawContent, ui: { ...rawContent.ui, sections: { ...rawContent.ui.sections, contact } } };
    const emails = new Set(JSON.stringify(content).match(/[\w.+-]+@[\w-]+\.[\w.]+/g));
    expect([...emails]).toEqual(['eduardodrozda@outlook.com']);
    expect(placeholders).toEqual(['voce@empresa.com', 'you@company.com']);
  });

  it('não divulga a cidade nem o estado (só o país)', () => {
    expect(JSON.stringify(rawContent)).not.toMatch(/Maringá|Maringa|Paraná|\/PR\b/);
    expect(getProfile('pt-BR').location).toEqual({ countryCode: 'BR', country: 'Brasil', label: 'Brasil · remoto' });
  });

  it('não contém o telefone dos PDFs nem outro número de telefone', () => {
    const text = readdirSync(__dirname)
      .filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts'))
      .map((f) => readFileSync(path.join(__dirname, f), 'utf8'))
      .join('\n');
    expect(text).not.toMatch(/99985|\+55\s?\(?\d{2}\)?\s?9?\d{4}-?\d{4}/);
  });

  it('aponta o PDF de currículo do idioma', () => {
    expect(getProfile('pt-BR').resumePdf).toBe('/files/Eduardo_Drozda_PT_BR.pdf');
    expect(getProfile('en').resumePdf).toBe('/files/Eduardo_Drozda_EN.pdf');
  });

  it('lista a graduação e a pós em andamento', () => {
    const [grad, post] = getEducation('pt-BR');
    expect(grad).toMatchObject({ institution: 'UniCesumar', end: '2019', inProgress: false });
    expect(post).toMatchObject({ institution: 'UniPDS', inProgress: true, end: undefined });
  });
});

describe('experiências', () => {
  it('são as 7 do currículo, da mais recente para a mais antiga', () => {
    expect(experiences.map((e) => e.id)).toEqual(['fcamara', 'mottu', 'picpay', 'zup', 'objective', 'elotech', 'uds']);
    const starts = experiences.map((e) => e.start);
    expect([...starts].sort().reverse()).toEqual(starts);
  });

  it('não citam Gwcloud', () => {
    expect(JSON.stringify(rawContent)).not.toMatch(/gwcloud/i);
  });

  it('calculam períodos e durações como o LinkedIn', () => {
    const exp = getExperiences('pt-BR');
    expect(exp[0]).toMatchObject({ period: 'JUL 2025 – AGO 2026', duration: '1 ano e 2 meses' });
    expect(exp[1]).toMatchObject({ period: 'JUL 2024 – JUL 2025', duration: '1 ano e 1 mês' });
    expect(exp[3]?.duration).toBe('2 anos e 1 mês');
    expect(exp[4]?.duration).toBe('1 ano');
    expect(exp[6]?.duration).toBe('1 ano e 5 meses');
    expect(getExperiences('en')[0]?.period).toBe('JUL 2025 – AUG 2026');
  });
});

describe('projetos', () => {
  const pt = getProjects('pt-BR');

  it('seguem a ordem definida com o Orbit em destaque', () => {
    expect(pt.map((p) => p.slug)).toEqual(['scalare-orbit', 'sr-maromba', 'intraact', 'recruta-simples', 'jaque-rosa']);
    expect(pt.filter((p) => p.featured).map((p) => p.slug)).toEqual(['scalare-orbit']);
  });

  it('Orbit e IntraAct declaram autoria de ponta a ponta', () => {
    for (const slug of ['scalare-orbit', 'intraact']) {
      expect(pt.find((p) => p.slug === slug)?.role).toMatch(/ponta a ponta/);
      expect(getProjects('en').find((p) => p.slug === slug)?.role).toMatch(/end to end/);
    }
  });

  it('usam as stacks informadas (Sr. Maromba em C# e .NET)', () => {
    const stack = (slug: string) => pt.find((p) => p.slug === slug)?.stack ?? [];
    expect(stack('scalare-orbit')).toEqual(expect.arrayContaining(['Node.js', 'TypeScript', 'LangGraph', 'DeepSeek']));
    expect(stack('sr-maromba')).toEqual(['C#', '.NET', 'Microservices', 'Microsoft Azure', 'React', 'React Native']);
    expect(stack('recruta-simples')).toEqual(expect.arrayContaining(['AWS', 'WhatsApp']));
    expect(stack('intraact')).toEqual(expect.arrayContaining(['Angular', 'NestJS', '.NET', 'Python', 'OMR']));
  });

  it('Sr. Maromba não tem URL inventada e usa a capa do projeto', () => {
    const mr = pt.find((p) => p.slug === 'sr-maromba');
    expect(mr?.url).toBeUndefined();
    expect(mr?.image).toMatchObject({ src: '/images/projects/sr-maromba-capa.png', width: 1920, height: 1080 });
  });
});

describe('arquivos referenciados existem em public/', () => {
  const pub = (p: string) => path.join(__dirname, '..', 'public', decodeURI(p));
  it('imagens dos projetos, mídia da foto e PDFs', () => {
    const files = [
      ...pt().flatMap((p) => (p.image ? [p.image.src] : [])),
      rawContent.profile.photo.poster,
      rawContent.profile.photo.mp4,
      rawContent.profile.photo.webm,
      rawContent.profile.resumePdf['pt-BR'],
      rawContent.profile.resumePdf.en,
    ];
    for (const f of files) expect(existsSync(pub(f)), f).toBe(true);
  });
  function pt() {
    return getProjects('pt-BR');
  }
});
