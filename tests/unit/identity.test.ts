import { describe, expect, it } from 'vitest';
import { findPhones, findTerms, parseTerms, resolveTerms } from '../../scripts/check-identity.mjs';

describe('findTerms', () => {
  it('trouve un terme sans tenir compte de la casse', () => {
    expect(findTerms('Bonjour DUPONTEL', ['dupontel'])).toEqual(['dupontel']);
  });
  it('trouve un terme sans tenir compte des accents', () => {
    expect(findTerms('Ève Dupôntél', ['dupontel'])).toEqual(['dupontel']);
    expect(findTerms('dupontel', ['Dupôntél'])).toEqual(['Dupôntél']);
  });
  it('ne renvoie rien en l’absence de terme', () => {
    expect(findTerms('Maxime S., ingénieur logiciel', ['dupontel'])).toEqual([]);
  });
  it('autorise le nom public mais détecte le nom complet', () => {
    expect(findTerms('Maxime S.', ['dupontel'])).toEqual([]);
    expect(findTerms('Maxime Dupontel', ['dupontel'])).toEqual(['dupontel']);
  });
});

describe('findPhones', () => {
  it('détecte les numéros français', () => {
    expect(findPhones('Appelez le 06 12 34 56 78')).toHaveLength(1);
    expect(findPhones('tel: 0612345678')).toHaveLength(1);
    expect(findPhones('+33 6 12 34 56 78')).toHaveLength(1);
    expect(findPhones('06.12.34.56.78')).toHaveLength(1);
  });
  it('ne signale pas les années, identifiants et empreintes', () => {
    expect(findPhones('2019-2022, novembre 2025 – octobre 2026')).toEqual([]);
    expect(findPhones('index-DfZ3a1B2c3d4e5f6a7b8c90612345678.css')).toEqual([]);
    expect(findPhones('width="1200" height="630" 1700000000000')).toEqual([]);
    expect(findPhones('2026-11-28T10:20:30.000Z')).toEqual([]);
  });
});

describe('parseTerms', () => {
  it('ignore lignes vides et commentaires', () => {
    expect(parseTerms('a\n\n# note\n  b  \n')).toEqual(['a', 'b']);
  });
});

describe('resolveTerms', () => {
  it('échoue en CI si la liste est absente ou vide', () => {
    expect(() => resolveTerms({ env: { CI: 'true' }, fileContent: null })).toThrow(/liste/i);
    expect(() =>
      resolveTerms({ env: { CI: 'true', IDENTITY_DENYLIST: '  \n' }, fileContent: null }),
    ).toThrow();
  });
  it('tolère l’absence de liste hors CI', () => {
    expect(resolveTerms({ env: {}, fileContent: null })).toEqual([]);
  });
  it('lit le secret ou le fichier', () => {
    expect(
      resolveTerms({ env: { CI: 'true', IDENTITY_DENYLIST: 'x\ny' }, fileContent: null }),
    ).toEqual(['x', 'y']);
    expect(resolveTerms({ env: {}, fileContent: 'z' })).toEqual(['z']);
  });
});
