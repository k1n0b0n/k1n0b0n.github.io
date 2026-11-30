// Second registre du pavage (frises, vignettes, bandeau d'appel à l'action) : arcs concentriques fins
// dans des tuiles de 1×1 à 3×3, d'après le projet Turtletoy « Spaghetti Turtellini ».
// Version simplifiée : la continuité des lignes d'une tuile à la suivante n'est pas garantie
// (limite connue, consignée dans la déclaration de sobriété).
import { arrondi } from './geometry';
import { mulberry32 } from './prng';

export type SpaghettiMotif = 'eventail' | 'eventail-masque' | 'demi' | 'cercle' | 'demi-masque';
export type SpaghettiRotation = 0 | 90 | 180 | 270;

export interface SpaghettiOptions {
  cols: number;
  rows: number;
  seed: number;
}

export interface SpaghettiTile {
  /** Coin de la tuile dans la grille. */
  x: number;
  y: number;
  /** Taille de la tuile : 1, 2 ou 3 cases de côté. */
  n: 1 | 2 | 3;
  /** Dessin de la tuile, tiré selon des seuils fixes. */
  motif: SpaghettiMotif;
  rot: SpaghettiRotation;
}

/** Arcs par case : plus il y en a, plus les lignes sont fines. */
const ARCS_PAR_CASE = 6;
const ROTATIONS: readonly SpaghettiRotation[] = [0, 90, 180, 270];

function motifDe(q: number): SpaghettiMotif {
  if (q < 0.38) return 'eventail';
  if (q < 0.62) return 'eventail-masque';
  if (q < 0.77) return 'demi';
  if (q < 0.88) return 'cercle';
  return 'demi-masque';
}

/**
 * Tuiles de la grille : quelques tuiles 3×3 et 2×2 posées au hasard sans recouvrement, le reste en
 * tuiles 1×1. Déterministe : même graine, même grille.
 */
export function tuilesSpaghetti({ cols, rows, seed }: SpaghettiOptions): SpaghettiTile[] {
  const r = mulberry32(seed);
  const occupee = Array.from({ length: rows }, () => new Array<boolean>(cols).fill(false));
  const posees: { x: number; y: number; n: 1 | 2 | 3 }[] = [];
  const libre = (x: number, y: number, n: number) => {
    if (x + n > cols || y + n > rows) return false;
    for (let dy = 0; dy < n; dy++) {
      for (let dx = 0; dx < n; dx++) if (occupee[y + dy]?.[x + dx]) return false;
    }
    return true;
  };
  const poser = (x: number, y: number, n: 1 | 2 | 3) => {
    for (let dy = 0; dy < n; dy++) {
      for (let dx = 0; dx < n; dx++) {
        const ligne = occupee[y + dy];
        if (ligne) ligne[x + dx] = true;
      }
    }
    posees.push({ x, y, n });
  };
  const grandes: [3 | 2, number][] = [
    [3, Math.round((cols * rows) / 16)],
    [2, Math.round((cols * rows) / 6)],
  ];
  for (const [n, voulues] of grandes) {
    let obtenues = 0;
    for (let essai = 0; essai < 400 && obtenues < voulues; essai++) {
      const x = Math.floor(r() * cols);
      const y = Math.floor(r() * rows);
      if (libre(x, y, n)) {
        poser(x, y, n);
        obtenues++;
      }
    }
  }
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) if (!occupee[y]?.[x]) poser(x, y, 1);
  }
  return posees.map(({ x, y, n }) => {
    const rot = ROTATIONS[Math.floor(r() * 4)] ?? 0;
    return { x, y, n, motif: motifDe(r()), rot };
  });
}

const g = (valeur: number): number => arrondi(valeur);

const eventail = (n: number): string => {
  let d = '';
  for (let i = 1; i <= n * ARCS_PAR_CASE; i++) {
    const p = (n * i) / (n * ARCS_PAR_CASE);
    d += `M${g(p)} 0A${g(p)} ${g(p)} 0 0 1 0 ${g(p)}`;
  }
  return d;
};

const demi = (n: number): string => {
  let d = '';
  for (let i = 1; i <= (n * ARCS_PAR_CASE) / 2; i++) {
    const p = i / ARCS_PAR_CASE;
    d += `M${g(n / 2 - p)} 0A${g(p)} ${g(p)} 0 0 0 ${g(n / 2 + p)} 0`;
  }
  return d;
};

const cercle = (n: number): string => {
  let d = '';
  for (let i = 1; i <= (n * ARCS_PAR_CASE) / 2; i++) {
    const p = i / ARCS_PAR_CASE;
    d += `M${g(n / 2 - p)} ${g(n / 2)}A${g(p)} ${g(p)} 0 1 0 ${g(n / 2 + p)} ${g(n / 2)}A${g(p)} ${g(p)} 0 1 0 ${g(n / 2 - p)} ${g(n / 2)}`;
  }
  return d;
};

function interieur(tuile: SpaghettiTile): string {
  const { n, motif } = tuile;
  const centre = n / 2;
  const arcs = (d: string, rotation: number) =>
    `<path class="sp" d="${d}" transform="rotate(${rotation} ${centre} ${centre})"/>`;
  const masque = (d: string, rotation: number) =>
    `<path class="spm" d="${d}" transform="rotate(${rotation} ${centre} ${centre})"/>`;
  const quart = `M0 0L${n} 0A${n} ${n} 0 0 1 0 ${n}Z`;
  const demiDisque = `M0 0L${g(n)} 0A${g(n / 2)} ${g(n / 2)} 0 0 1 0 0Z`;
  switch (motif) {
    case 'eventail':
      return arcs(eventail(n), 0);
    case 'eventail-masque':
      return arcs(eventail(n), 0) + masque(quart, 180) + arcs(eventail(n), 180);
    case 'demi':
      return arcs(demi(n), 0);
    case 'cercle':
      return arcs(cercle(n), 0);
    case 'demi-masque':
      return arcs(demi(n), 0) + masque(demiDisque, 180) + arcs(demi(n), 180);
  }
}

/**
 * SVG décoratif du second registre. Les couleurs viennent du CSS : `.m2` (fond), `.sp` (arcs) et
 * `.spm` (masque qui découpe les arcs). Aucune couleur n'est écrite dans le dessin.
 */
export function renderSpaghetti(options: SpaghettiOptions): string {
  const corps = tuilesSpaghetti(options)
    .map(
      (tuile) =>
        `<g transform="translate(${tuile.x} ${tuile.y}) rotate(${tuile.rot} ${tuile.n / 2} ${tuile.n / 2})">${interieur(tuile)}</g>`,
    )
    .join('');
  return (
    `<svg viewBox="0 0 ${options.cols} ${options.rows}" preserveAspectRatio="xMidYMid slice" ` +
    `focusable="false" aria-hidden="true"><rect class="m2" width="${options.cols}" height="${options.rows}"/>${corps}</svg>`
  );
}
