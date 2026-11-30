// Construction d'une variante du pavage : toutes les pièces, leurs paramètres de mouvement et le
// fragment HTML servi par le site. Port du banc d'essai (specs/004-visual-identity/banc/), avec vingt
// pièces qui pivotent à l'arrivée. Entièrement déterministe : même forme, même sortie.
import { gzipSync } from 'node:zlib';
import { FORMES_RETENUES, SIDES, rotationDe, type FormeDef } from './forms';
import { S3, arrondi, at, faces, geo, type Face } from './geometry';
import { estVivante, randomMatching, tirerVivante } from './matching';
import { mulberry32 } from './prng';

/** Pièces qui pivotent pendant l'arrivée (FR-002). */
export const PIVOTS = 20;
/** Premier départ de pivot, en secondes après le début de l'arrivée. */
export const PIVOT_DEBUT = 0.8;
/** Écart entre deux départs de pivot (jamais deux au même instant ; au plus 8 en même temps). */
export const PIVOT_PAS = 0.115;
/** Durée d'un pivot. */
export const PIVOT_DUREE = 0.9;
/** Retard de la cascade par rang de diagonale, en millisecondes. */
export const CASCADE_PAS_MS = 28;
/** Durée d'une pose de la cascade, en secondes. */
export const CASCADE_DUREE = 0.48;
/** Rang maximal de la cascade (0 à 20). */
export const CASCADE_RANGS = 20;
/** Fin de l'arrivée, en secondes (FR-006 : 3,9 s au plus). */
export const ARRIVEE_FIN = PIVOT_DEBUT + (PIVOTS - 1) * PIVOT_PAS + PIVOT_DUREE;
/** Plafond de poids compressé d'une variante, en octets. */
export const OCTETS_GZ_MAX = 8000;

export interface Piece {
  /** Indices de grille. */
  i: number;
  j: number;
  /** Centre dans le repère de la grille. */
  cx: number;
  cy: number;
  /** Triangle : pointe en haut. */
  up: boolean;
  /** Parité des tons (damier des carrés à nombre impair de points). */
  c0: 0 | 1;
  /** Appariement sans croisement des points de la bordure. */
  appariement: number[];
  /** Faces à deux tons ; seule la face du ton 1 est dessinée. */
  faces: Face[];
  /** Toujours vrai après construction : au moins une rotation autorisée change le dessin. */
  vivante: true;
  /** Rang de la cascade d'arrivée (0 à 20). */
  d: number;
  /** Début et longueur de la plage de défilement (tactile), en pixels. */
  s: number;
  len: number;
  /** Sens du mouvement au défilement. */
  sens: 1 | -1;
  /** Pièces qui pivotent à l'arrivée : délai en secondes et angle final (un cran) en degrés. */
  w?: number;
  r?: number;
}

export interface Variante {
  forme: FormeDef;
  /** Largeur sur hauteur du cadre (3 / 2 pour toutes les formes). */
  ratio: number;
  pieces: Piece[];
  /** Fragment HTML : la figure et ses pièces. */
  html: string;
  /** Pièces « mortes » remplacées par une pièce qui change (FR-027). */
  remplacees: number;
  /** Poids du fragment compressé (gzip, niveau 9). */
  octetsGz: number;
}

interface Case {
  i: number;
  j: number;
  cx: number;
  cy: number;
  up: boolean;
}

/** Cases de la grille couvrant le cadre : les pièces des bords débordent et sont recadrées. */
function cases(forme: FormeDef): { W: number; H: number; liste: Case[] } {
  const { kind, cols } = forme;
  const liste: Case[] = [];
  if (kind === 'carre') {
    const W = cols;
    const H = (W * 2) / 3;
    for (let j = 0; j < H; j++) {
      for (let i = 0; i < W; i++) liste.push({ i, j, cx: i + 0.5, cy: j + 0.5, up: true });
    }
    return { W, H, liste };
  }
  const W = cols * S3;
  const H = W / 1.5;
  if (kind === 'hexa') {
    for (let j = -1; j < H / 1.5 + 2; j++) {
      for (let i = -1; i < cols + 2; i++) {
        const cx = i * S3 + (((j % 2) + 2) % 2 ? S3 / 2 : 0);
        const cy = 1.5 * j;
        if (cx + S3 / 2 > 0 && cx - S3 / 2 < W && cy + 1 > 0 && cy - 1 < H) {
          liste.push({ i, j, cx, cy, up: true });
        }
      }
    }
    return { W, H, liste };
  }
  for (let j = -1; j < H / 1.5 + 2; j++) {
    for (let i = -2; i < cols * 2 + 3; i++) {
      const up = (((i + j) % 2) + 2) % 2 === 0;
      const cx = (i * S3) / 2;
      const y0 = 1.5 * j;
      const cy = up ? y0 + 1 : y0 + 0.5;
      if (cx + 1 > 0 && cx - 1 < W && cy + 1 > 0 && cy - 1 < H) liste.push({ i, j, cx, cy, up });
    }
  }
  return { W, H, liste };
}

/** Classe de découpe d'une pièce. */
export const classeDeDecoupe = (forme: Pick<FormeDef, 'kind'>, up: boolean): string =>
  `k-${forme.kind === 'tri' ? (up ? 'up' : 'down') : forme.kind}`;

const cacheVariantes = new Map<string, Variante>();

/** Construit (une fois) la variante d'une forme. */
export function variante(forme: FormeDef): Variante {
  const connue = cacheVariantes.get(forme.id);
  if (connue) return connue;
  const resultat = construire(forme);
  cacheVariantes.set(forme.id, resultat);
  return resultat;
}

/** Variantes émises au build, dans l'ordre des formes retenues. */
export const variantesRetenues = (): Variante[] => FORMES_RETENUES.map((forme) => variante(forme));

/** Construit une variante sans passer par le cache (les tests comparent deux constructions). */
export function construire(forme: FormeDef): Variante {
  const { kind, m, seed } = forme;
  const demi = kind === 'carre' ? 0.5 : 1;
  const { pas: a } = rotationDe(forme);
  const courbure = m <= 2 ? 0.42 : 0.38;
  const { W, H, liste } = cases(forme);
  const N = SIDES[kind] * m;

  // Flux aléatoires distincts : appariements, remplacements, paramètres de défilement, choix des pivots.
  const rp = mulberry32(seed ^ 0x7f4a7c15);
  const ra = mulberry32(seed ^ 0x51ed270b);
  const rr = mulberry32(seed ^ 0x9e3779b9);
  const r = mulberry32(seed);

  const visibles = liste
    .map((_, idx) => idx)
    .filter((idx) => {
      const c = at(liste, idx);
      return c.cx > 0 && c.cx < W && c.cy > 0 && c.cy < H;
    });
  const pivots: number[] = [];
  const voulus = Math.min(PIVOTS, visibles.length);
  while (pivots.length < voulus) {
    const choisie = at(visibles, Math.floor(rr() * visibles.length));
    if (!pivots.includes(choisie)) pivots.push(choisie);
  }

  let remplacees = 0;
  const pieces: Piece[] = liste.map((c, idx) => {
    const G = geo(kind, m, c.up);
    let appariement = randomMatching(N, rp);
    if (!estVivante(appariement, forme)) {
      remplacees++;
      appariement = tirerVivante(N, ra, forme);
    }
    const c0 = (kind === 'carre' && m % 2 === 1 ? (((c.i + c.j) % 2) + 2) % 2 : 0) as 0 | 1;
    const piece: Piece = {
      ...c,
      c0,
      appariement,
      faces: faces(G, appariement, m, c0, courbure),
      vivante: true,
      d: Math.min(
        CASCADE_RANGS,
        Math.max(0, Math.round(((c.cx + c.cy) / (W + H)) * CASCADE_RANGS)),
      ),
      s: Math.floor(r() * 280),
      len: 140 + Math.floor(r() * 120),
      sens: r() < 0.5 ? -1 : 1,
    };
    const rang = pivots.indexOf(idx);
    if (rang >= 0) {
      piece.w = arrondi(PIVOT_DEBUT + rang * PIVOT_PAS);
      piece.r = a;
    }
    return piece;
  });

  const spans = pieces.map((piece) => {
    const dessin = piece.faces
      .filter((face) => face.couleur === 1)
      .map((face) => face.d)
      .join('');
    const classes = ['t', classeDeDecoupe(forme, piece.up)];
    if (piece.w !== undefined) classes.push('v');
    const style = [
      `left:${arrondi(((piece.cx - demi) / W) * 100)}%`,
      `top:${arrondi(((piece.cy - demi) / H) * 100)}%`,
      `--d:${piece.d}`,
      `--s:${piece.s}`,
      `--len:${piece.len}`,
      `--sens:${piece.sens}`,
    ];
    if (piece.w !== undefined) style.push(`--w:${piece.w}s`, `--r:${piece.r}deg`);
    return (
      `<span class="${classes.join(' ')}" style="${style.join(';')}">` +
      `<svg viewBox="${-demi} ${-demi} ${2 * demi} ${2 * demi}" aria-hidden="true" focusable="false">` +
      `<g><path d="${dessin}"/></g></svg></span>`
    );
  });

  const html =
    `<figure class="fig" data-key="${forme.id}" data-n="${pieces.length}" ` +
    `style="--bw:${arrondi(((2 * demi) / W) * 100)}%;--bh:${arrondi(((2 * demi) / H) * 100)}%;--a:${a}deg">` +
    `${spans.join('')}</figure>`;

  return {
    forme,
    ratio: arrondi(W / H),
    pieces,
    html,
    remplacees,
    octetsGz: gzipSync(html, { level: 9 }).length,
  };
}
