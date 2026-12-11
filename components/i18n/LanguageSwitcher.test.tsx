import { render, screen } from '@testing-library/react';
import { alternates } from '@/lib/routes';
import { LanguageSwitcher } from './LanguageSwitcher';

describe('LanguageSwitcher', () => {
  it('liga a home ao equivalente no outro idioma e marca o atual', () => {
    render(<LanguageSwitcher current="pt-BR" hrefs={alternates({ page: 'home' })} label="Idioma" />);
    expect(screen.getByRole('link', { name: /English/ })).toHaveAttribute('href', '/en');
    expect(screen.getByRole('link', { name: /Português/ })).toHaveAttribute('aria-current', 'true');
  });

  it('em subpágina de projeto usa o segmento localizado', () => {
    render(
      <LanguageSwitcher current="en" hrefs={alternates({ page: 'project', slug: 'intraact' })} label="Language" />,
    );
    expect(screen.getByRole('link', { name: /Português/ })).toHaveAttribute('href', '/projetos/intraact');
    expect(screen.getByRole('link', { name: /English/ })).toHaveAttribute('href', '/en/projects/intraact');
    expect(screen.getByRole('link', { name: /English/ })).toHaveAttribute('hreflang', 'en');
  });

  it('no currículo aponta para /cv e /en/cv', () => {
    render(<LanguageSwitcher current="en" hrefs={alternates({ page: 'cv' })} label="Language" />);
    expect(screen.getByRole('link', { name: /Português/ })).toHaveAttribute('href', '/cv');
  });
});
