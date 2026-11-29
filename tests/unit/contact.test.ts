import { describe, expect, it } from 'vitest';
import { buildBody, buildMailto } from '../../src/lib/contact';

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

describe('buildMailto avec corps', () => {
  it('encode l’objet et le corps (accents, retours à la ligne)', () => {
    const href = buildMailto(
      'test@example.invalid',
      'Proposition de mission',
      'Bonjour,\n\nÉchéance :',
    );
    expect(href).toBe(
      'mailto:test@example.invalid?subject=Proposition%20de%20mission&body=Bonjour%2C%0A%0A%C3%89ch%C3%A9ance%20%3A',
    );
  });
  it('omet le corps vide', () => {
    expect(buildMailto('test@example.invalid', 'Objet', '')).not.toContain('body=');
  });
});

describe('buildBody', () => {
  it('sépare les lignes du canevas par une ligne vide', () => {
    expect(buildBody(['Bonjour,', 'Mon projet :'])).toBe('Bonjour,\n\nMon projet :');
  });
  it('reste sous 600 caractères pour le canevas maximal (6 lignes de 80)', () => {
    const body = buildBody(Array.from({ length: 6 }, () => 'x'.repeat(80)));
    expect(body.length).toBeLessThanOrEqual(600);
  });
});
