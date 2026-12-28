import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { App } from '../src/App';

describe('Algebrain application shell', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.replaceState(null, '', '/');
  });

  it('renders a skip link and all 29 branches with KaTeX math notation', () => {
    render(<App />);
    const skipLink = screen.getByRole('link', { name: 'Skip to main content' });
    expect(skipLink).toHaveAttribute('href', '#main-content');
    expect(screen.getByRole('heading', { name: 'Algebrain' })).toBeInTheDocument();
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

  it('switches workspace tabs cleanly via ui-sdk Tabs', () => {
    render(<App />);
    expect(screen.queryByRole('tab', { name: /Visual Labs/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: /Calculator/i })).not.toBeInTheDocument();

    const dojoTab = screen.getByRole('tab', { name: /Mental math/i });
    fireEvent.click(dojoTab);
    expect(screen.getByRole('heading', { name: 'Mental Math' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Squaring Numbers Ending in 5' })).toBeInTheDocument();

    const toolsTab = screen.getByRole('tab', { name: /Study tools/i });
    fireEvent.click(toolsTab);
    expect(screen.getByRole('heading', { name: 'Study tools' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Reveal answer' }));
    expect(screen.getByRole('button', { name: 'Good' })).toBeInTheDocument();

    const examsTab = screen.getByRole('tab', { name: /Mock exams/i });
    fireEvent.click(examsTab);
    fireEvent.click(screen.getByRole('button', { name: /Start 5-question exam/i }));
    expect(screen.getByText('Question 1 of 5')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Submit exam/i }));
    expect(screen.getByText('Mock exam report')).toBeInTheDocument();
  });

  it('opens the full Branch Explorer with chapters, intuition, and mental shortcuts', () => {
    render(<App />);
    fireEvent.click(screen.getByText('Linear Algebra with Computer Science Applications'));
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
    fireEvent.click(screen.getByRole('button', { name: 'Eigenvalues & Trace-Determinant Shortcut' }));
    expect(screen.getByText(/summing to the trace/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Mark mastered' }));
    expect(screen.getByRole('button', { name: 'Mastered' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Practice' }));
    expect(screen.getByRole('button', { name: 'Check answer' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Show strategy hint' }));
    expect(screen.getByText(/Strategy hint:/i)).toBeInTheDocument();
  });

  it('switches to the interactive Prerequisite Skill Tree view', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Skill tree' }));
    expect(screen.getByText('Tier 1: Foundations')).toBeInTheDocument();
    expect(screen.getByText('Tier 4: Advanced')).toBeInTheDocument();
  });

  it('restores workspace tab from URL query params', () => {
    window.history.replaceState(null, '', '/?tab=mental-math');
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Mental Math' })).toBeInTheDocument();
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
