import { describe, it, expect } from 'vitest';
import { formatNumber, pluralize } from '../src/lib/format';

describe('format helpers', () => {
  it('pluralizes counts across zero, one, two, and thousands', () => {
    expect(pluralize(0, 'lesson', 'lessons')).toBe('0 lessons');
    expect(pluralize(1, 'lesson', 'lessons')).toBe('1 lesson');
    expect(pluralize(2, 'lesson', 'lessons')).toBe('2 lessons');
    expect(pluralize(1000, 'lesson', 'lessons')).toBe('1,000 lessons');
  });

  it('formats numbers with locale separators', () => {
    expect(formatNumber(0)).toBe('0');
    expect(formatNumber(1250)).toBe('1,250');
  });
});
