import { describe, expect, it } from 'vitest';
import { formatMonth, formatPeriod } from '../../src/lib/format';

describe('formatMonth', () => {
  it('abrège le mois AAAA-MM à la française', () => {
    expect(formatMonth('2025-11')).toBe('nov.\u00a02025');
    expect(formatMonth('2010-06')).toBe('juin\u00a02010');
    expect(formatMonth('2024-09')).toBe('sept.\u00a02024');
  });
  it('abrège les douze mois', () => {
    const attendus = [
      'janv.',
      'févr.',
      'mars',
      'avr.',
      'mai',
      'juin',
      'juil.',
      'août',
      'sept.',
      'oct.',
      'nov.',
      'déc.',
    ];
    attendus.forEach((mois, index) => {
      expect(formatMonth(`2020-${String(index + 1).padStart(2, '0')}`)).toBe(`${mois}\u00a02020`);
    });
  });
  it('refuse un mois invalide', () => {
    expect(() => formatMonth('2020-13')).toThrow(/invalide/);
  });
});

describe('formatPeriod', () => {
  it('formate une période terminée', () => {
    expect(formatPeriod('2025-11', '2026-10')).toBe('nov.\u00a02025 – oct.\u00a02026');
  });
  it('formate une période en cours', () => {
    expect(formatPeriod('2025-11')).toBe('depuis nov.\u00a02025');
  });
});
