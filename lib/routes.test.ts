import { absoluteUrl, alternates, resolvePublicPath, routes } from './routes';

describe('routes', () => {
  it('monta as URLs públicas por idioma', () => {
    expect(routes.home('pt-BR')).toBe('/');
    expect(routes.home('en')).toBe('/en');
    expect(routes.home('pt-BR', 'projetos')).toBe('/#projetos');
    expect(routes.home('en', 'projetos')).toBe('/en#projetos');
    expect(routes.cv('pt-BR')).toBe('/cv');
    expect(routes.cv('en')).toBe('/en/cv');
    expect(routes.project('pt-BR', 'intraact')).toBe('/projetos/intraact');
    expect(routes.project('en', 'intraact')).toBe('/en/projects/intraact');
  });

  it('gera os equivalentes da mesma página nos dois idiomas', () => {
    expect(alternates({ page: 'home' })).toEqual({ 'pt-BR': '/', en: '/en' });
    expect(alternates({ page: 'project', slug: 'scalare-orbit' })).toEqual({
      'pt-BR': '/projetos/scalare-orbit',
      en: '/en/projects/scalare-orbit',
    });
  });

  it('gera URLs absolutas no host www', () => {
    expect(absoluteUrl('/')).toBe('https://www.eduardodrozda.com/');
    expect(absoluteUrl('/en/cv')).toBe('https://www.eduardodrozda.com/en/cv');
  });
});

describe('resolvePublicPath (proxy)', () => {
  it('reescreve pt-BR sem prefixo', () => {
    expect(resolvePublicPath('/')).toEqual({ type: 'rewrite', to: '/pt-BR' });
    expect(resolvePublicPath('/cv')).toEqual({ type: 'rewrite', to: '/pt-BR/cv' });
    expect(resolvePublicPath('/nao-existe-xyz')).toEqual({ type: 'rewrite', to: '/pt-BR/nao-existe-xyz' });
    expect(resolvePublicPath('/fr')).toEqual({ type: 'rewrite', to: '/pt-BR/fr' });
  });

  it('redireciona o prefixo padrão explícito', () => {
    expect(resolvePublicPath('/pt-BR')).toEqual({ type: 'redirect', to: '/' });
    expect(resolvePublicPath('/pt-BR/cv')).toEqual({ type: 'redirect', to: '/cv' });
  });

  it('mapeia o segmento localizado de projetos em inglês', () => {
    expect(resolvePublicPath('/en')).toEqual({ type: 'next' });
    expect(resolvePublicPath('/en/cv')).toEqual({ type: 'next' });
    expect(resolvePublicPath('/en/projects/intraact')).toEqual({ type: 'rewrite', to: '/en/projetos/intraact' });
    expect(resolvePublicPath('/en/projetos/intraact')).toEqual({ type: 'redirect', to: '/en/projects/intraact' });
  });
});
