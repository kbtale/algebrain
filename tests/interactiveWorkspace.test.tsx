import { beforeEach, it, expect, vi } from 'vitest';
import { fireEvent, screen, render, act } from '@testing-library/react';
import { createAgent } from '@ui-sdk/react/agent';
import { App } from '../src/App';
import { CubeLesson } from '../src/components/CubeLesson';
import { readMistakes, clearMistakes } from '../src/lib/journal';
import { CURRICULUM_BY_SLUG } from '../src/data/curriculum';
import { lessonProblem, matchesLessonAnswer } from '../src/lib/lessonPractice';
import { Calculus } from '../src/components/Calculus';
import { LinearAlgebra } from '../src/components/LinearAlgebra';
import { Probability, sampleCoins } from '../src/components/Probability';
import { Functions } from '../src/components/Functions';

const button = (name: string) => screen.getByRole('button', { name });
const click = (name: string) => fireEvent.click(button(name));

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState(null, '', '/');
});

it('launches the interactive cube lesson from Home and resumes on return', () => {
  const first = render(<App />);
  click('Try interactive cube lesson');
  expect(screen.getByRole('heading', { name: 'Start with one edge' })).toBeVisible();
  click('2');
  click('Check answer');
  click('Next step');
  expect(screen.getByRole('heading', { name: /double a cube/i })).toBeVisible();
  click('8');
  click('Check answer');
  click('Next step');
  expect(screen.getByRole('slider', { name: 'Layers' })).toBeInTheDocument();
  first.unmount();

  window.history.replaceState(null, '', '/');
  render(<App />);
  expect(screen.getByText(/50 XP/)).toBeVisible();
  click('Continue lesson');
  expect(screen.getByRole('navigation', { name: 'Course syllabus' })).toBeVisible();
});

it('supports named controls and explains a volume error without duplicate credit', async () => {
  const record = vi.fn();
  const agent = createAgent();
  render(<CubeLesson onFinish={vi.fn()} onRecord={record} />);
  click('Go to step 2');
  await act(async () => {
    const result = await agent.act({ steps: [{ ref: 'Show hint', action: 'press' }] });
    expect(result.ok, result.error?.message).toBe(true);
  });
  expect(button('Hide hint')).toBeVisible();
  click('4');
  click('Check answer');
  expect(readMistakes()[0]).toMatchObject({ sectionId: 'geo-1-2', submitted: '4', expected: '8' });
  click('8');
  click('Check answer');
  click('Go to step 2');
  click('8');
  click('Check answer');
  expect(record.mock.calls).toEqual([['needs-review'], ['success']]);
  click('Go to step 4');
  expect(screen.getByRole('img', { name: /Six faces/ })).toBeVisible();
  click('Fold');
  expect(screen.getByRole('img', { name: /glass unit cubes/ })).toBeVisible();
  clearMistakes();
  expect(readMistakes()).toEqual([]);
});

it('accepts the intended response for every lesson variant', () => {
  for (const branch of Object.values(CURRICULUM_BY_SLUG)) {
    for (const section of branch.chapters.flatMap((c) => c.sections)) {
      for (let n = 0; n < 3; n++) {
        const problem = lessonProblem(branch.slug, section, n);
        expect(problem.topic).toBe(section.title);
        expect(matchesLessonAnswer(problem, problem.expectedAnswer), section.id).toBe(true);
        if (problem.choices) expect(problem.choices.length).toBeGreaterThan(1);
      }
    }
  }
});

it('switches function families and renders comparison curves', () => {
  render(<Functions />);
  click('Reciprocal');
  expect(screen.getByText(/Asymptotes/)).toBeVisible();
  click('Compare');
  expect(screen.getByText(/Intersections with/)).toBeVisible();
  click('Line');
  expect(screen.getByText(/Slope 1/)).toBeVisible();
});

it('links a change in resolution to the integral and supports surface exploration', () => {
  render(<Calculus />);
  click('Integral');
  const previous = screen.getByText(/Left sum/).textContent;
  click('Double the resolution');
  expect(screen.getByText(/Left sum/).textContent).not.toBe(previous);
  click('Taylor');
  expect(screen.getByText(/Absolute error/)).toBeVisible();
  click('Surface');
  expect(screen.getByRole('img', { name: /Saddle/ })).toBeVisible();
});

it('collapses area to zero for a projection', () => {
  render(<LinearAlgebra />);
  click('Projection');
  expect(screen.getByText(/Current area 0/)).toBeVisible();
});

it('simulates repeatable samples and conditional probabilities', () => {
  expect(sampleCoins(2, 0.5, 4, () => 0).counts).toEqual([0, 0, 4]);
  expect(sampleCoins(2, 0.5, 4, () => 1).counts).toEqual([4, 0, 0]);
  render(<Probability />);
  click('Run 100 samples');
  expect(screen.getByText(/Wilson intervals/)).toBeVisible();
  click('Conditional');
  expect(screen.getByText(/71.4286%/)).toBeVisible();
});
