import { describe, expect, it } from 'vitest';
import { rawContent } from '@/content';
import { buildLlmsFullTxt, buildLlmsTxt } from './llms';

describe('llms.txt', () => {
  const txt = buildLlmsTxt();

  it('segue a convenção: H1, resumo em blockquote e seções com links descritos', () => {
    expect(txt.startsWith("# Eduardo Drozda\n\n> I'm a senior software engineer in Brazil")).toBe(true);
    for (const section of ['## Profile', '## Projects', '## Contact', '## Optional']) expect(txt).toContain(section);
    const links = txt.match(/^- \[[^\]]+\]\(https:\/\/[^)]+\): .+$/gm) ?? [];
    expect(links.length).toBeGreaterThanOrEqual(6 + rawContent.projects.length);
  });

  it('aponta para páginas e PDFs nos dois idiomas, no host www', () => {
    for (const path of ['/', '/en', '/cv', '/en/cv', '/files/Eduardo_Drozda_PT_BR.pdf', '/files/Eduardo_Drozda_EN.pdf', '/en/projects/scalare-orbit', '/projetos/scalare-orbit']) {
      expect(txt).toContain(`](https://www.eduardodrozda.com${path === '/' ? '/' : path})`);
    }
    expect(txt).not.toMatch(/https:\/\/eduardodrozda\.com/);
  });
});

describe('llms-full.txt', () => {
  const full = buildLlmsFullTxt();
  const [en, pt] = full.split('\n---\n');

  it('tem as 6 experiências e os 5 projetos nos dois idiomas', () => {
    for (const part of [en!, pt!]) {
      for (const exp of rawContent.experiences) expect(part).toContain(`### ${exp.role}, ${exp.company}`);
      for (const p of rawContent.projects) expect(part).toContain(`### ${p.title}`);
      expect(part).toContain('eduardodrozda@outlook.com');
    }
    expect(en).toContain('Professional experience');
    expect(pt).toContain('Experiência profissional');
  });

  it('não expõe telefone', () => {
    expect(full).not.toMatch(/99985|\+55|\(44\)|telefone|phone/i);
  });
});
