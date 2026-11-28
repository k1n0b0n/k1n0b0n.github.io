import { describe, expect, it } from 'vitest';
import { buildMailto } from '../../src/lib/contact';

describe('buildMailto', () => {
  it('construit un lien mailto avec un sujet encodé', () => {
    expect(buildMailto('test@example.invalid', 'Bonjour & merci')).toBe(
      'mailto:test@example.invalid?subject=Bonjour%20%26%20merci',
    );
  });
  it('utilise un sujet par défaut', () => {
    expect(buildMailto('test@example.invalid')).toMatch(
      /^mailto:test@example\.invalid\?subject=.+/,
    );
  });
  it('refuse une adresse invalide', () => {
    expect(() => buildMailto('pas-une-adresse')).toThrow(/adresse/i);
    expect(() => buildMailto('a b@c.d')).toThrow();
    expect(() => buildMailto('')).toThrow();
  });
});
