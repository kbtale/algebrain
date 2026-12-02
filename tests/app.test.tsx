import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { App } from '../src/App';

describe('Algebrain application shell', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders all 29 branches with KaTeX math notation', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Algebrain' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'All Branches (29)' })).toBeInTheDocument();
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
    const dojoTab = screen.getByRole('tab', { name: /Mental Math Dojo/i });
    fireEvent.click(dojoTab);
    expect(screen.getByText('Rapid Mental Calculation Dojo')).toBeInTheDocument();
  });

  it('opens branch preview dialog on card click', () => {
    render(<App />);
    fireEvent.click(screen.getByText('Linear Algebra with Computer Science Applications'));
    expect(screen.getByText('Key Mathematical Relationship')).toBeInTheDocument();
    expect(screen.getByText('Mental Calculation Shortcut')).toBeInTheDocument();
  });

  it('toggles high-clarity display setting via ui-sdk Switch', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Display settings' }));
    const switches = await screen.findAllByRole('switch', { hidden: true });
    fireEvent.click(switches[0]);
    expect(document.documentElement.dataset.highClarity).toBe('true');
  });
});
