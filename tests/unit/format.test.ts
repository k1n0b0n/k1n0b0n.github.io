import { describe, expect, it } from 'vitest';
import { formatMonth, formatPeriod } from '../../src/lib/format';

describe('formatMonth', () => {
  it('formate un mois AAAA-MM en français', () => {
    expect(formatMonth('2025-11')).toBe('novembre 2025');
    expect(formatMonth('2010-06')).toBe('juin 2010');
  });
});

describe('formatPeriod', () => {
  it('formate une période terminée', () => {
    expect(formatPeriod('2025-11', '2026-10')).toBe('novembre 2025 – octobre 2026');
  });
  it('formate une période en cours', () => {
    expect(formatPeriod('2025-11')).toBe('depuis novembre 2025');
  });
});
