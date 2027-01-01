import { beforeEach, expect, it } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { App } from '../src/App';

beforeEach(() => {
  window.localStorage.clear();
  window.history.replaceState(null, '', '/?tab=courses&branch=algebra_i&section=alg1-1-1');
});

it('keeps the slope problem and mastery aligned with the selected lesson', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('tab', { name: 'Practice' }));
  expect(screen.getByText(/Find the slope of the line through/i)).toBeVisible();
  const input = screen.getByRole('textbox', { name: 'Answer' });
  act(() => {
    fireEvent.input(input, { target: { value: '2' } });
  });
  fireEvent.click(screen.getByRole('button', { name: 'Check answer' }));
  expect(screen.getByText(/Correct. Equivalent/)).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Check answer' }));
  const data = JSON.parse(localStorage.getItem('algebrain:mastery:v1')!);
  expect(data.totalXp).toBe(25);
  expect(Object.keys(data.sections)).toEqual(['alg1-1-1']);
  fireEvent.click(screen.getByRole('button', { name: 'Next problem' }));
  expect(screen.getByText(/Find the slope of the line through/i)).toBeVisible();
});
