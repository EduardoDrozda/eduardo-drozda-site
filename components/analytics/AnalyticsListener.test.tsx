import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ButtonLink } from '@/components/ui/Button';
import { ANALYTICS_EVENTS } from '@/lib/analytics';
import { AnalyticsListener } from './AnalyticsListener';

const track = vi.hoisted(() => vi.fn());
vi.mock('@vercel/analytics', () => ({ track }));

const preventNavigation = (e: Event) => e.preventDefault();

describe('AnalyticsListener', () => {
  beforeEach(() => {
    track.mockClear();
    document.documentElement.lang = 'en';
    window.history.pushState({}, '', '/en');
    document.addEventListener('click', preventNavigation);
  });
  afterEach(() => {
    cleanup();
    document.removeEventListener('click', preventNavigation);
  });

  it('cv_open sai só com lang e path, mesmo clicando num filho do link', () => {
    render(
      <>
        <AnalyticsListener />
        <ButtonLink href="/files/Eduardo_Drozda_EN.pdf" download="Eduardo_Drozda_EN.pdf" data-track="cv_open">
          <span>Download CV</span>
        </ButtonLink>
      </>,
    );
    fireEvent.click(screen.getByText('Download CV'));
    expect(track).toHaveBeenCalledTimes(1);
    expect(track).toHaveBeenCalledWith('cv_open', { lang: 'en', path: '/en' });
    expect(Object.keys(track.mock.calls[0]![1])).toEqual(['lang', 'path']);
  });

  it('ignora eventos fora da lista fechada e cliques sem data-track', () => {
    render(
      <>
        <AnalyticsListener />
        <a href="#a" data-track="email_typed">x</a>
        <a href="#b">y</a>
      </>,
    );
    fireEvent.click(screen.getByText('x'));
    fireEvent.click(screen.getByText('y'));
    expect(track).not.toHaveBeenCalled();
  });

  it('a lista de eventos é a do spec', () => {
    expect([...ANALYTICS_EVENTS].sort()).toEqual(
      ['contact_success', 'cv_open', 'github_open', 'lang_switch', 'linkedin_open', 'project_live_open', 'projects_view'].sort(),
    );
  });
});
