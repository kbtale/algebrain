import { beforeEach, it, expect, vi } from 'vitest';
import { fireEvent, screen, render, act } from '@testing-library/react';
import { createAgent } from '@ui-sdk/react/agent';
import { App } from '../src/App';
import { CubeLesson } from '../src/components/CubeLesson';
import { readMistakes } from '../src/lib/journal';
import { CURRICULUM_BY_SLUG } from '../src/data/curriculum';
import { lessonProblem, matchesLessonAnswer } from '../src/lib/lessonPractice';
import { ProofBuilder } from '../src/components/ProofBuilder';
import { Sandbox } from '../src/components/Sandbox';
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

it('starts with the geometry experiment and resumes from Today on return', () => {
  const first = render(<App />);
  expect(screen.getByRole('heading', { name: /double a cube/i })).toBeVisible();
  click('8');
  click('Check answer');
  click('Next step');
  expect(screen.getByRole('slider', { name: 'Layers' })).toBeInTheDocument();
  first.unmount();
  window.history.replaceState(null, '', '/');
  render(<App />);
  expect(screen.getByText(/25 XP/)).toBeVisible();
  click('Continue lesson');
  expect(screen.getByRole('img', { name: /glass unit cubes/ })).toBeVisible();
});

it('supports named controls and explains a volume error without duplicate credit', async () => {
  const record = vi.fn();
  const agent = createAgent();
  render(<CubeLesson onFinish={vi.fn()} onRecord={record} />);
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

it('requires both a statement and its reason', () => {
  render(<ProofBuilder />);
  click('Odd numbers');
  fireEvent.click(screen.getByLabelText(/m=2a/));
  click('Factor out the common two.');
  expect(screen.getByText(/Check which operation/)).toBeVisible();
  click('Represent the odd integers using integers a and b.');
  expect(screen.getByText(/1 of 4/)).toBeVisible();
});

it('stores editable expressions and notes locally and handles invalid syntax', () => {
  const first = render(<Sandbox />);
  click('Note');
  fireEvent.change(screen.getByLabelText('Note 2'), { target: { value: 'Try the intercept.' } });
  click('Calculation');
  fireEvent.input(screen.getByLabelText('Calculation 3'), { target: { value: 'sqrt(' } });
  expect(screen.getByText(/Enter an expression/)).toBeVisible();
  first.unmount();
  render(<Sandbox />);
  expect(screen.getByDisplayValue('Try the intercept.')).toBeVisible();
});
