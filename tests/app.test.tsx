import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { App } from '../src/App';

describe('Algebrain application shell', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.replaceState(null, '', '/');
  });

  it('opens on Home with starter tracks, skip link, logo, and 4 clear destinations', () => {
    render(<App />);
    const skipLink = screen.getByRole('link', { name: 'Skip to main content' });
    expect(skipLink).toHaveAttribute('href', '#main-content');
    expect(screen.getByRole('heading', { level: 1, name: 'Home' })).toBeInTheDocument();
    expect(document.querySelectorAll('img[src$="favicon.svg"]').length).toBeGreaterThanOrEqual(1);

    const nav = screen.getByRole('navigation', { name: 'Workspace' });
    expect(within(nav).getByRole('button', { name: 'Home' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(within(nav).getByRole('button', { name: 'Courses' })).toBeInTheDocument();
    expect(within(nav).getByRole('button', { name: 'Practice' })).toBeInTheDocument();
    expect(within(nav).getByRole('button', { name: 'Review' })).toBeInTheDocument();

    expect(screen.getByRole('heading', { name: 'Choose where to begin' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Find my level' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Try interactive cube lesson' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Up next' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Needs review' })).toBeInTheDocument();
  });

  it('launches the interactive cube lesson from Home with breadcrumb and tabs intact', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Try interactive cube lesson' }));
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Start with one edge' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Lesson' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Practice' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Geometry lab' })).toBeInTheDocument();
  });

  it('filters branches by learning pathway in Courses', () => {
    window.history.replaceState(null, '', '/?tab=courses');
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'Courses' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'All (29)' })).toBeInTheDocument();
    expect(document.querySelectorAll('.katex').length).toBeGreaterThan(20);

    fireEvent.click(screen.getByRole('button', { name: 'Calculus & Analysis (4)' }));
    expect(screen.getByText('AP Calculus BC')).toBeInTheDocument();
    expect(screen.queryByText('Game Theory')).not.toBeInTheDocument();
  });

  it('navigates across Home, Courses, Practice, and Review with 1:1 headings', () => {
    render(<App />);
    const nav = screen.getByRole('navigation', { name: 'Workspace' });

    fireEvent.click(within(nav).getByRole('button', { name: 'Practice' }));
    expect(within(nav).getByRole('button', { name: 'Practice' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Practice' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Squaring Numbers Ending in 5' }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Flashcards/i }));
    const cardArticle = screen.getByText(/Fast mental formula for squaring/i).closest('article');
    expect(cardArticle).not.toBeNull();
    expect(cardArticle!.querySelectorAll('.katex').length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole('button', { name: 'Reveal answer' }));
    expect(screen.getByRole('button', { name: 'Good' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Mock exams/i }));
    fireEvent.click(screen.getByRole('button', { name: /Start 5-question exam/i }));
    expect(screen.getByText('Question 1 of 5')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Submit exam/i }));
    expect(screen.getByText('Mock exam report')).toBeInTheDocument();

    fireEvent.click(within(nav).getByRole('button', { name: 'Review' }));
    expect(within(nav).getByRole('button', { name: 'Review' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Review' })).toBeInTheDocument();
    expect(screen.getByText('Nothing to review yet')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Bookmarks & notes/i }));
    expect(screen.getByText('No saved lessons or notes yet')).toBeInTheDocument();
  });

  it('opens the master-detail Branch Explorer with persistent syllabus, lesson, and practice solver', () => {
    window.history.replaceState(null, '', '/?tab=courses');
    render(<App />);
    fireEvent.click(screen.getByText('Linear Algebra with Computer Science Applications'));
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Course syllabus' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Column View, Determinants/,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText('Why it works')).toBeInTheDocument();
    expect(screen.getByText('Mental speed trick')).toBeInTheDocument();
    expect(screen.getByText('Walkthrough')).toBeInTheDocument();
    expect(screen.getByText('Common pitfalls')).toBeInTheDocument();
    expect(screen.getByText('Worked example')).toBeInTheDocument();
    expect(screen.getByText('Concept check')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Challenge' }));
    expect(screen.getByText(/Challenge result:/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Foundational' }));
    fireEvent.click(screen.getByRole('button', { name: '(4, 9)' }));
    expect(screen.getByText(/Correct \(\+25 XP\)\./i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Mark mastered' }));
    expect(screen.getByRole('button', { name: 'Mastered' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Practice' }));
    expect(screen.getByRole('button', { name: 'Check answer' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Show strategy hint' }));
    expect(screen.getByText(/Strategy hint:/i)).toBeInTheDocument();

    const breadcrumb = screen.getByRole('navigation', { name: 'Breadcrumb' });
    fireEvent.click(within(breadcrumb).getByRole('button', { name: 'Courses' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Courses' })).toBeInTheDocument();
  });

  it('switches to the Skill map view', () => {
    window.history.replaceState(null, '', '/?tab=courses');
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Skill map' }));
    expect(screen.getByText('Tier 1: Foundations')).toBeInTheDocument();
    expect(screen.getByText('Tier 4: Advanced')).toBeInTheDocument();
  });

  it('maps legacy URL query params cleanly into the 4 destinations', () => {
    window.history.replaceState(null, '', '/?tab=today');
    const first = render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'Home' })).toBeInTheDocument();
    first.unmount();

    window.history.replaceState(null, '', '/?tab=mental-math');
    const second = render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'Practice' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Mental math' })).toHaveAttribute('data-selected');
    second.unmount();

    window.history.replaceState(null, '', '/?tab=study-tools');
    const third = render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'Practice' })).toBeInTheDocument();
    third.unmount();

    window.history.replaceState(null, '', '/?tab=notebook');
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'Review' })).toBeInTheDocument();
  });

  it('toggles high-clarity display and dark theme settings', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Display settings' }));
    const switches = await screen.findAllByRole('switch', { hidden: true });
    fireEvent.click(switches[0]);
    expect(document.documentElement.dataset.highClarity).toBe('true');

    const darkButton = await screen.findByRole('button', { name: 'Dark', hidden: true });
    fireEvent.click(darkButton);
    expect(document.documentElement.dataset.theme).toBe('dark');
  });
});
