// Géométrie des pièces : sommets, points de raccord sur la bordure, accords de Bézier, faces à deux tons
// et polygones de découpe. Port du banc d'essai (specs/004-visual-identity/banc/).
import { SIDES, type Kind } from './forms';

export const S3 = Math.sqrt(3);

/** Arrondi à trois décimales (poids du fragment). */
export const arrondi = (valeur: number): number => +valeur.toFixed(3);

export type Point = readonly [number, number];

export interface Geometrie {
  /** Nombre de côtés. */
  n: number;
  /** Rayon du cercle circonscrit. */
  R: number;
  /** Sommets, dans le sens horaire. */
  V: readonly Point[];
  /** Nombre de points de raccord sur la bordure (n × m). */
  N: number;
  /** Points de raccord, côté après côté. */
  pts: readonly Point[];
  /** Normale rentrante associée à chaque point (direction des accords). */
  nor: readonly Point[];
  /** Sommet qui termine chaque côté. */
  corners: readonly Point[];
}

const cache = new Map<string, Geometrie>();

/** Pièce centrée en (0, 0) : carré, hexagone (pointe en haut), triangle (pointe en haut ou en bas). */
export function geo(kind: Kind, m: number, up = true): Geometrie {
  const key = `${kind}${m}${up}`;
  const connu = cache.get(key);
  if (connu) return connu;
  const n = SIDES[kind];
  const R = kind === 'carre' ? Math.SQRT1_2 : 1;
  const a0 = kind === 'carre' ? -135 : kind === 'hexa' ? -90 : up ? -90 : 90;
  const V: Point[] = Array.from({ length: n }, (_, k) => {
    const angle = ((a0 + (360 * k) / n) * Math.PI) / 180;
    return [R * Math.cos(angle), R * Math.sin(angle)] as const;
  });
  const pts: Point[] = [];
  const nor: Point[] = [];
  const corners: Point[] = [];
  for (let k = 0; k < n; k++) {
    const A = at(V, k);
    const B = at(V, (k + 1) % n);
    const mid: Point = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
    const L = Math.hypot(mid[0], mid[1]);
    const normale: Point = [-mid[0] / L, -mid[1] / L];
    for (let j = 1; j <= m; j++) {
      const t = j / (m + 1);
      pts.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]);
      nor.push(normale);
    }
    corners.push(B);
  }
  const resultat: Geometrie = { n, R, V, N: n * m, pts, nor, corners };
  cache.set(key, resultat);
  return resultat;
}

/** Accès à un tableau qui ne peut pas sortir de ses bornes (le projet interdit `undefined` implicite). */
export function at<T>(liste: readonly T[], index: number): T {
  const valeur = liste[index];
  if (valeur === undefined) throw new Error(`Indice hors bornes : ${index}`);
  return valeur;
}

interface Accord {
  a: Point;
  b: Point;
  c1: Point;
  c2: Point;
}

function chord(P: Geometrie, A: number, B: number, k: number): Accord {
  const a = at(P.pts, A);
  const b = at(P.pts, B);
  const na = at(P.nor, A);
  const nb = at(P.nor, B);
  const d = k * Math.hypot(a[0] - b[0], a[1] - b[1]);
  return {
    a,
    b,
    c1: [a[0] + na[0] * d, a[1] + na[1] * d],
    c2: [b[0] + nb[0] * d, b[1] + nb[1] * d],
  };
}

export interface Face {
  /** Ton de la face : 0 ou 1 (seules les faces du ton 1 sont dessinées, le ton 0 est le fond). */
  couleur: 0 | 1;
  d: string;
}

/**
 * Faces à deux tons d'une pièce. `c0` décale la parité des tons (damier des carrés à nombre impair de
 * points) ; `k` règle la courbure des accords.
 */
export function faces(
  P: Geometrie,
  mt: readonly number[],
  m: number,
  c0: number,
  k: number,
): Face[] {
  const X = (p: Point) => `${arrondi(p[0])} ${arrondi(p[1])}`;
  const vu = new Array<boolean>(P.N).fill(false);
  const sortie: Face[] = [];
  for (let s = 0; s < P.N; s++) {
    if (vu[s]) continue;
    let d = `M${X(at(P.pts, s))}`;
    let cur = s;
    do {
      vu[cur] = true;
      const nx = (cur + 1) % P.N;
      if (cur % m === m - 1) d += `L${X(at(P.corners, Math.floor(cur / m)))}`;
      d += `L${X(at(P.pts, nx))}`;
      const to = at(mt, nx);
      const ch = chord(P, nx, to, k);
      d += `C${X(ch.c1)} ${X(ch.c2)} ${X(ch.b)}`;
      cur = to;
    } while (cur !== s);
    sortie.push({ couleur: ((c0 + s + 1) % 2) as 0 | 1, d: `${d}Z` });
  }
  return sortie;
}

/**
 * Ton de chaque segment de la bordure (du point p au point p + 1, coin compris) : un segment appartient
 * à la face qui le parcourt. Sert à vérifier la règle de raccord (FR-026).
 */
export function tonsDeBordure(P: Geometrie, mt: readonly number[], c0: number): number[] {
  const tons = new Array<number>(P.N).fill(-1);
  const vu = new Array<boolean>(P.N).fill(false);
  for (let s = 0; s < P.N; s++) {
    if (vu[s]) continue;
    const ton = (c0 + s + 1) % 2;
    let cur = s;
    do {
      vu[cur] = true;
      tons[cur] = ton;
      cur = at(mt, (cur + 1) % P.N);
    } while (cur !== s);
  }
  return tons;
}

/** Polygone de découpe d'une pièce (légèrement agrandi pour ne laisser aucun jour entre voisines). */
export function polygoneDeDecoupe(kind: Kind, up: boolean): string {
  const inflation = 1.03;
  const demi = kind === 'carre' ? 0.5 : 1;
  const P = geo(kind, 1, up);
  return P.V.map(
    ([x, y]) =>
      `${arrondi(50 + ((x * inflation) / demi) * 50)}% ${arrondi(50 + ((y * inflation) / demi) * 50)}%`,
  ).join(',');
}

/** Classes de découpe des pièces : `k-carre`, `k-hexa`, `k-up` et `k-down`. */
export const CLASSES_DE_DECOUPE: readonly { classe: string; kind: Kind; up: boolean }[] = [
  { classe: 'k-carre', kind: 'carre', up: true },
  { classe: 'k-hexa', kind: 'hexa', up: true },
  { classe: 'k-up', kind: 'tri', up: true },
  { classe: 'k-down', kind: 'tri', up: false },
];
