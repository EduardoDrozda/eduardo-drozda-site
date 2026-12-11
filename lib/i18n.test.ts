import { defaultLocale, isLocale, locales } from './i18n';

describe('i18n', () => {
  it('supports pt-BR (default) and en', () => {
    expect(locales).toEqual(['pt-BR', 'en']);
    expect(defaultLocale).toBe('pt-BR');
  });

  it('rejects unknown locales', () => {
    expect(isLocale('en')).toBe(true);
    expect(isLocale('fr')).toBe(false);
  });
});
