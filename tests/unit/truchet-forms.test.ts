import { describe, expect, it } from 'vitest';
import {
  FORMES,
  FORMES_RETENUES,
  FORME_PAR_DEFAUT,
  SIDES,
  formeDe,
  rotationDe,
} from '../../src/lib/truchet/forms';
import { nombreDAppariements } from '../../src/lib/truchet/matching';

const IDS = ['c2', 'c3', 'c4', 'h1', 'h2', 'h3', 'h4', 't2', 't4', 't6'];

describe('FormeDef.id', () => {
  it('compte dix formes aux identifiants uniques', () => {
    expect(FORMES.map((forme) => forme.id)).toEqual(IDS);
    expect(new Set(FORMES.map((forme) => forme.id)).size).toBe(10);
  });
  it('refuse un identifiant inconnu', () => {
    expect(() => formeDe('x9')).toThrow(/inconnue/);
    expect(formeDe('h2').kind).toBe('hexa');
  });
});

describe('FormeDef.cols (grille ×2)', () => {
  it('suit les colonnes fixées par la spec', () => {
    expect(Object.fromEntries(FORMES.map((forme) => [forme.id, forme.cols]))).toEqual({
      c2: 24,
      c3: 18,
      c4: 14,
      h1: 16,
      h2: 14,
      h3: 11,
      h4: 9,
      t2: 12,
      t4: 8,
      t6: 6,
    });
  });
});

describe('FormeDef.kind et FormeDef.m', () => {
  it('associe chaque forme à sa pièce et à son nombre de points par côté', () => {
    expect(FORMES.map((forme) => `${forme.kind}${forme.m}`)).toEqual([
      'carre2',
      'carre3',
      'carre4',
      'hexa1',
      'hexa2',
      'hexa3',
      'hexa4',
      'tri2',
      'tri4',
      'tri6',
    ]);
  });
  it('impose un nombre pair de points au triangle (sinon aucun appariement n’existe)', () => {
    for (const forme of FORMES.filter((candidate) => candidate.kind === 'tri')) {
      expect(forme.m % 2).toBe(0);
      expect((SIDES.tri * forme.m) % 2).toBe(0);
    }
    expect(() => rotationDe({ kind: 'tri', m: 3 })).toThrow(/pair/);
  });
  it('a un nombre pair de points de bordure pour toutes les formes', () => {
    for (const forme of FORMES) expect((SIDES[forme.kind] * forme.m) % 2).toBe(0);
  });
});

describe('rotations autorisées', () => {
  it('donne un pas de 90°, 180°, 60° ou 120° selon la parité', () => {
    const pas = Object.fromEntries(FORMES.map((forme) => [forme.id, rotationDe(forme).pas]));
    expect(pas).toEqual({
      c2: 90,
      c3: 180,
      c4: 90,
      h1: 120,
      h2: 60,
      h3: 120,
      h4: 60,
      t2: 120,
      t4: 120,
      t6: 120,
    });
  });
  it('rend le nombre de positions distinctes (360 / pas)', () => {
    for (const forme of FORMES) {
      const { pas, tours } = rotationDe(forme);
      expect(tours * pas).toBe(360);
    }
  });
});

describe('FormeDef.defaut', () => {
  it('désigne une seule forme par défaut : l’hexagone à 2 sections', () => {
    const defauts = FORMES.filter((forme) => forme.defaut);
    expect(defauts.map((forme) => forme.id)).toEqual(['h2']);
    expect(FORME_PAR_DEFAUT).toBe('h2');
  });
});

describe('FormeDef.retenue', () => {
  it('garde la forme par défaut parmi les formes retenues', () => {
    expect(FORMES_RETENUES.map((forme) => forme.id)).toContain(FORME_PAR_DEFAUT);
    expect(formeDe(FORME_PAR_DEFAUT).retenue).toBe(true);
  });
  it('retient les dix formes au départ', () => {
    expect(FORMES_RETENUES).toHaveLength(10);
  });
});

describe('FormeDef.seed', () => {
  it('fixe une graine entière pour chaque variante', () => {
    for (const forme of FORMES) {
      expect(Number.isInteger(forme.seed)).toBe(true);
      expect(forme.seed).toBe(20261128);
    }
  });
});

describe('appariements possibles', () => {
  it('suit les nombres de Catalan (hexagone à 2 sections : 12 points, 132 appariements)', () => {
    expect(nombreDAppariements(formeDe('h2'))).toBe(132);
    expect(nombreDAppariements(formeDe('c2'))).toBe(14);
  });
});
