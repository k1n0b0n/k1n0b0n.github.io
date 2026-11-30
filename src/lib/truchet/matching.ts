// Appariements sans croisement des points de la bordure (une pièce = un appariement), tirés de façon
// uniforme grâce aux nombres de Catalan, rotations et test de « pièce vivante ».
import type { FormeDef } from './forms';
import { SIDES, rotationDe } from './forms';
import { at } from './geometry';

/** Nombres de Catalan : CAT[n] = nombre d'appariements sans croisement de 2n points. */
const CAT: number[] = [1];
for (let n = 1; n <= 14; n++) CAT[n] = Math.round((at(CAT, n - 1) * 2 * (2 * n - 1)) / (n + 1));

/** Nombre d'appariements possibles pour une forme (sert aux statistiques et aux tests). */
export const nombreDAppariements = (forme: Pick<FormeDef, 'kind' | 'm'>): number =>
  at(CAT, (SIDES[forme.kind] * forme.m) / 2);

/**
 * Tire un appariement sans croisement de N points (N pair), de façon uniforme et sans énumérer
 * tous les appariements : `mt[i]` est le point apparié au point i.
 */
export function randomMatching(N: number, rng: () => number): number[] {
  const mt = new Array<number>(N).fill(-1);
  const rec = (lo: number, hi: number): void => {
    if (lo > hi) return;
    const paires = (hi - lo + 1) / 2;
    let x = rng() * at(CAT, paires);
    let t = 0;
    for (; t < paires; t++) {
      const poids = at(CAT, t) * at(CAT, paires - 1 - t);
      if (x < poids) break;
      x -= poids;
    }
    if (t >= paires) t = paires - 1;
    const j = lo + 1 + 2 * t;
    mt[lo] = j;
    mt[j] = lo;
    rec(lo + 1, j - 1);
    rec(j + 1, hi);
  };
  rec(0, N - 1);
  return mt;
}

/** Appariement obtenu en tournant la pièce de `decalage` points de la bordure. */
export function tourner(mt: readonly number[], decalage: number): number[] {
  const N = mt.length;
  const sortie = new Array<number>(N).fill(-1);
  for (let i = 0; i < N; i++) sortie[(i + decalage) % N] = (at(mt, i) + decalage) % N;
  return sortie;
}

/** Décalage, en points de la bordure, d'un cran de rotation (1, puis 2, 3… crans en multipliant). */
export function decalageDUnCran(forme: Pick<FormeDef, 'kind' | 'm'>): number {
  const N = SIDES[forme.kind] * forme.m;
  return (N * rotationDe(forme).pas) / 360;
}

/**
 * Une pièce est « vivante » si au moins une rotation autorisée change son dessin : sinon son
 * mouvement serait invisible (FR-027).
 */
export function estVivante(mt: readonly number[], forme: Pick<FormeDef, 'kind' | 'm'>): boolean {
  const N = mt.length;
  const { tours } = rotationDe(forme);
  const decalage = decalageDUnCran(forme);
  const reference = mt.join(',');
  for (let j = 1; j < tours; j++) {
    if (tourner(mt, (decalage * j) % N).join(',') !== reference) return true;
  }
  return false;
}

/** Tire un appariement vivant (1 000 essais au plus ; sinon le build échoue). */
export function tirerVivante(
  N: number,
  rng: () => number,
  forme: Pick<FormeDef, 'kind' | 'm'>,
): number[] {
  for (let essai = 0; essai < 1000; essai++) {
    const mt = randomMatching(N, rng);
    if (estVivante(mt, forme)) return mt;
  }
  throw new Error('Aucune pièce vivante tirée en 1 000 essais : vérifier la forme.');
}
