import { describe, expect, it } from 'vitest';
import { readContactConfig } from '../../src/lib/site';

const valide = {
  PUBLIC_CONTACT_EMAIL: 'test@example.invalid',
  SITE_URL: 'https://example.invalid',
};

describe('readContactConfig', () => {
  it('lit une configuration valide', () => {
    expect(readContactConfig(valide, 'production')).toEqual({
      email: 'test@example.invalid',
      siteUrl: 'https://example.invalid',
    });
  });
  it('refuse en production une adresse absente', () => {
    expect(() => readContactConfig({ SITE_URL: valide.SITE_URL }, 'production')).toThrow(
      /PUBLIC_CONTACT_EMAIL/,
    );
  });
  it('refuse en production une URL de site absente', () => {
    expect(() =>
      readContactConfig({ PUBLIC_CONTACT_EMAIL: valide.PUBLIC_CONTACT_EMAIL }, 'production'),
    ).toThrow(/SITE_URL/);
  });
  it('tolère en développement l’absence des deux valeurs', () => {
    expect(readContactConfig({}, 'development')).toEqual({ email: null, siteUrl: null });
  });
  it('refuse une adresse mal formée, même en développement', () => {
    expect(() =>
      readContactConfig({ PUBLIC_CONTACT_EMAIL: 'pas-une-adresse' }, 'development'),
    ).toThrow(/PUBLIC_CONTACT_EMAIL/);
    expect(() => readContactConfig({ PUBLIC_CONTACT_EMAIL: 'a b@c.d' }, 'development')).toThrow();
  });
  it('exige une URL de site en https en production', () => {
    expect(() =>
      readContactConfig({ ...valide, SITE_URL: 'http://example.invalid' }, 'production'),
    ).toThrow(/SITE_URL/);
  });
  it('accepte http://localhost en développement', () => {
    expect(readContactConfig({ SITE_URL: 'http://localhost:4321' }, 'development').siteUrl).toBe(
      'http://localhost:4321',
    );
  });
  it('ignore les valeurs vides', () => {
    expect(readContactConfig({ PUBLIC_CONTACT_EMAIL: '', SITE_URL: '' }, 'development')).toEqual({
      email: null,
      siteUrl: null,
    });
  });
});
