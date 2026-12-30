import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { App } from '../src/App';

describe('Algebrain application shell', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.replaceState(null, '', '/?tab=courses');
  });

  it('renders a skip link, logo mark, Courses heading, and all 29 branches with KaTeX', () => {
    render(<App />);
    const skipLink = screen.getByRole('link', { name: 'Skip to main content' });
    expect(skipLink).toHaveAttribute('href', '#main-content');
    expect(screen.getByRole('heading', { level: 1, name: 'Courses' })).toBeInTheDocument();
    expect(document.querySelectorAll('img[src$="favicon.svg"]').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole('button', { name: 'All (29)' })).toBeInTheDocument();
    expect(screen.getByText('Fundamentals of Math')).toBeInTheDocument();
    expect(screen.getByText('Game Theory')).toBeInTheDocument();
    expect(document.querySelectorAll('.katex').length).toBeGreaterThan(20);
  });

  it('filters branches by learning pathway', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Calculus & Analysis (4)' }));
    expect(screen.getByText('AP Calculus BC')).toBeInTheDocument();
    expect(screen.queryByText('Game Theory')).not.toBeInTheDocument();
  });

  it('navigates across Courses, Mental math, Practice, and Notebook with aria-current', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Today' }));
    const mentalBtn = screen.getAllByRole('button', { name: 'Mental math' })[0];
    fireEvent.click(mentalBtn);
    expect(screen.getByRole('button', { name: 'Practice' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Mental math' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Squaring Numbers Ending in 5' }),
    ).toBeInTheDocument();

    const practiceBtn = screen.getAllByRole('button', { name: 'Practice' })[0];
    fireEvent.click(practiceBtn);
    expect(practiceBtn).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('heading', { level: 1, name: 'Practice' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Reveal answer' }));
    expect(screen.getByRole('button', { name: 'Good' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Mock exams/i }));
    fireEvent.click(screen.getByRole('button', { name: /Start 5-question exam/i }));
    expect(screen.getByText('Question 1 of 5')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Submit exam/i }));
    expect(screen.getByText('Mock exam report')).toBeInTheDocument();

    const notebookBtn = screen.getAllByRole('button', { name: 'Notebook' })[0];
    fireEvent.click(notebookBtn);
    expect(notebookBtn).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('heading', { level: 1, name: 'Notebook' })).toBeInTheDocument();
    expect(screen.getByText('No reviews due.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: 'Focus timer' }));
    expect(screen.getByRole('button', { name: 'Start timer' })).toBeInTheDocument();
  });

  it('opens the Branch Explorer with breadcrumb, deep lesson, and practice solver', () => {
    render(<App />);
    fireEvent.click(screen.getByText('Linear Algebra with Computer Science Applications'));
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Column View, Determinants/,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText('Why it works')).toBeInTheDocument();
    expect(screen.getByText('Mental speed trick')).toBeInTheDocument();
    expect(screen.getByText('Conceptual walkthrough')).toBeInTheDocument();
    expect(screen.getByText('Common pitfalls')).toBeInTheDocument();
    expect(screen.getByText('Worked derivation')).toBeInTheDocument();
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

  it('switches to the Skill tree view', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Knowledge atlas' }));
    expect(screen.getByText('Tier 1: Foundations')).toBeInTheDocument();
    expect(screen.getByText('Tier 4: Advanced')).toBeInTheDocument();
  });

  it('restores workspace destination from URL query params including legacy study-tools', () => {
    window.history.replaceState(null, '', '/?tab=mental-math');
    const first = render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'Mental math' })).toBeInTheDocument();
    first.unmount();

    window.history.replaceState(null, '', '/?tab=study-tools');
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'Practice' })).toBeInTheDocument();
  });

  it('toggles high-clarity display and dark theme settings', async () => {
    render(<App />);
    fireEvent.click(screen.getAllByRole('button', { name: 'Display settings' })[0]);
    const switches = await screen.findAllByRole('switch', { hidden: true });
    fireEvent.click(switches[0]);
    expect(document.documentElement.dataset.highClarity).toBe('true');

    const darkButton = await screen.findByRole('button', { name: 'Dark', hidden: true });
    fireEvent.click(darkButton);
    expect(document.documentElement.dataset.theme).toBe('dark');
  });
});
