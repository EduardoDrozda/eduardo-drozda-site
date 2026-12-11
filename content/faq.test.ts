import { getFaq, getMetrics, getProfile } from './index';

describe('FAQ do currículo', () => {
  it.each(['pt-BR', 'en'] as const)('%s usa os mesmos fatos do conteúdo', (lang) => {
    const text = getFaq(lang).map((f) => `${f.question} ${f.answer}`).join('\n');
    const profile = getProfile(lang);
    expect(text).toContain(getMetrics(lang)[0]!.value); // 10+
    expect(text).toContain('2016');
    expect(text).toContain(profile.location.country);
    expect(text).toContain(profile.email);
    expect(text).not.toMatch(/mottu|gwcloud/i);
    expect(getFaq(lang)).toHaveLength(6);
  });
});
