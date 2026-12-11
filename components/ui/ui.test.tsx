import { render, screen } from '@testing-library/react';
import { Button, ButtonLink } from './Button';
import { Chip } from './Chip';
import { SectionHeader } from './SectionHeader';

describe('Button', () => {
  it.each(['primary', 'secondary', 'ghost'] as const)('variante %s usa só classes de token', (variant) => {
    render(<Button variant={variant}>Ação</Button>);
    const btn = screen.getByRole('button', { name: 'Ação' });
    expect(btn.className).toContain('type-button-label');
    expect(btn.className).not.toMatch(/#[0-9a-f]{3,8}|rgb\(/i);
    expect(btn.className).toContain('min-h-11');
  });

  it('link externo abre em nova aba com rel seguro', () => {
    render(
      <ButtonLink href="https://github.com/EduardoDrozda" external variant="ghost">
        GitHub
      </ButtonLink>,
    );
    const link = screen.getByRole('link', { name: 'GitHub' });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('download usa <a download>', () => {
    render(
      <ButtonLink href="/files/Eduardo_Drozda_EN.pdf" download="Eduardo_Drozda_EN.pdf" variant="secondary">
        CV
      </ButtonLink>,
    );
    expect(screen.getByRole('link', { name: 'CV' })).toHaveAttribute('download', 'Eduardo_Drozda_EN.pdf');
  });
});

describe('Chip', () => {
  it.each([
    ['default', 'text-text-secondary'],
    ['cyan', 'text-neon-cyan'],
    ['magenta', 'text-neon-magenta'],
  ] as const)('tom %s', (tone, cls) => {
    render(<Chip tone={tone}>Angular</Chip>);
    expect(screen.getByText('Angular').className).toContain(cls);
  });
});

describe('SectionHeader', () => {
  it('renderiza rótulo, título e descrição opcional', () => {
    const { rerender } = render(<SectionHeader label="01 // Sobre" title="É um prazer" description="Desc" />);
    expect(screen.getByText('01 // Sobre')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'É um prazer' })).toHaveClass('type-display-section-m', 'md:type-display-section');
    expect(screen.getByText('Desc')).toBeInTheDocument();
    rerender(<SectionHeader label="x" title="Sem desc" />);
    expect(screen.queryByText('Desc')).not.toBeInTheDocument();
  });
});
