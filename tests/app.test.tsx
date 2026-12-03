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
    expect(screen.getByRole('heading', { name: 'Squaring Numbers Ending in 5' })).toBeInTheDocument();

    const calcTab = screen.getByRole('tab', { name: /Calculator/i });
    fireEvent.click(calcTab);
    expect(screen.getByText('Interactive Calculation Scratchpad')).toBeInTheDocument();
    expect(screen.getByTestId('calculator-output')).toHaveTextContent('= 0.75');

    const labsTab = screen.getByRole('tab', { name: /Visual Labs/i });
    fireEvent.click(labsTab);
    expect(screen.getByRole('heading', { name: 'Visual Math Labs' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /Unit Circle & Trig/i }));
    expect(screen.getByText('Synchronized Sine Wave y = sin(theta)')).toBeInTheDocument();

    const toolsTab = screen.getByRole('tab', { name: /Study Tools/i });
    fireEvent.click(toolsTab);
    expect(screen.getByRole('heading', { name: 'Study Tools & Recall Studio' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Reveal Answer' }));
    expect(screen.getByRole('button', { name: 'Good' })).toBeInTheDocument();

    const examsTab = screen.getByRole('tab', { name: /Mock Exams/i });
    fireEvent.click(examsTab);
    fireEvent.click(screen.getByRole('button', { name: /Start 5-Question Mock Exam/i }));
    expect(screen.getByText('Question 1 of 5')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Submit Exam/i }));
    expect(screen.getByText('Mock Exam Report')).toBeInTheDocument();
  });

  it('opens the full Branch Explorer with chapters, intuition, and mental shortcuts', () => {
    render(<App />);
    fireEvent.click(screen.getByText('Linear Algebra with Computer Science Applications'));
    expect(screen.getByText('Why It Works (Intuition)')).toBeInTheDocument();
    expect(screen.getByText('Mental Speed Trick & Mnemonic')).toBeInTheDocument();
    expect(screen.getByText('Deep Conceptual Walkthrough')).toBeInTheDocument();
    expect(screen.getByText('Common Pitfalls & Sanity Checks')).toBeInTheDocument();
    expect(screen.getByText('Worked Derivation')).toBeInTheDocument();
    expect(screen.getByText('Quick Concept Check')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Challenge Example' }));
    expect(screen.getByText(/Challenge Result:/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Foundational Example' }));
    fireEvent.click(screen.getByRole('button', { name: '(4, 9)' }));
    expect(screen.getByText(/Correct \(\+25 XP\)/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Eigenvalues & Trace-Determinant Shortcut' }));
    expect(screen.getByText(/summing to the trace/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Mark Mastered/i }));
    expect(screen.getByRole('button', { name: 'Mastered' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Practice & Step Solver/i }));
    expect(screen.getByRole('button', { name: 'Check Answer' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Show Hint 1/i }));
    expect(screen.getByText(/Hint 1 \(Strategy\)/i)).toBeInTheDocument();
  });

  it('switches to the interactive Prerequisite Skill Tree view', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Explore Skill Tree/i }));
    expect(screen.getByText('Tier 1: Foundations')).toBeInTheDocument();
    expect(screen.getByText('Tier 4: Advanced & University')).toBeInTheDocument();
  });

  it('toggles high-clarity display setting via ui-sdk Switch', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Display settings' }));
    const switches = await screen.findAllByRole('switch', { hidden: true });
    fireEvent.click(switches[0]);
    expect(document.documentElement.dataset.highClarity).toBe('true');
  });
});
