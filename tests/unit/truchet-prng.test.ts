import { describe, expect, it } from 'vitest';
import { mulberry32, seedFrom } from '../../src/lib/truchet/prng';

const take = (random: () => number, count: number) => Array.from({ length: count }, random);

describe('mulberry32', () => {
  it('rend la même suite pour la même graine', () => {
    expect(take(mulberry32(20261128), 20)).toEqual(take(mulberry32(20261128), 20));
  });
  it('rend une suite différente pour une autre graine', () => {
    expect(take(mulberry32(1), 20)).not.toEqual(take(mulberry32(2), 20));
  });
  it('reste dans [0, 1)', () => {
    for (const value of take(mulberry32(7), 1000)) {
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });
});

describe('seedFrom', () => {
  it('est stable et sensible au texte', () => {
    expect(seedFrom('Réalisation')).toBe(seedFrom('Réalisation'));
    expect(seedFrom('Réalisation')).not.toBe(seedFrom('Réalisation 2'));
  });
  it('rend un entier non signé de 32 bits', () => {
    const seed = seedFrom('Titre');
    expect(Number.isInteger(seed)).toBe(true);
    expect(seed).toBeGreaterThanOrEqual(0);
    expect(seed).toBeLessThan(2 ** 32);
  });
});
