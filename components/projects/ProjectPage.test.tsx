import { render, screen, within } from '@testing-library/react';
import { ProjectPage } from './ProjectPage';

describe('ProjectPage', () => {
  it.each([
    ['pt-BR', 'scalare-orbit', /ponta a ponta/],
    ['pt-BR', 'intraact', /ponta a ponta/],
    ['en', 'scalare-orbit', /end to end/],
  ] as const)('%s/%s declara autoria de ponta a ponta', (lang, slug, re) => {
    render(<ProjectPage lang={lang} slug={slug} />);
    expect(screen.getByText(re)).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });

  it('Sr. Maromba não tem link externo e mostra a capa do projeto', () => {
    const { container } = render(<ProjectPage lang="pt-BR" slug="sr-maromba" />);
    expect(screen.queryByRole('link', { name: /acessar o projeto/i })).not.toBeInTheDocument();
    expect(container.querySelector('img')).toHaveAttribute('alt', expect.stringContaining('Capa do Sr. Maromba'));
    expect(screen.getByText('Projeto sem endereço público.')).toBeInTheDocument();
  });

  it('link externo abre em nova aba com rel seguro', () => {
    render(<ProjectPage lang="pt-BR" slug="intraact" />);
    const link = screen.getByRole('link', { name: /acessar o projeto/i });
    expect(link).toHaveAttribute('href', 'https://intraactbrasil.com.br/');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('o último projeto aponta para o primeiro (wrap) e volta para #projetos', () => {
    render(<ProjectPage lang="en" slug="jaque-rosa" />);
    const nav = screen.getByRole('navigation', { name: 'Projects' });
    expect(within(nav).getByRole('link', { name: /next project/i })).toHaveAttribute('href', '/en/projects/scalare-orbit');
    expect(within(nav).getByRole('link', { name: /back to projects/i })).toHaveAttribute('href', '/en#projetos');
  });
});
