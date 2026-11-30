// Façade du pavage décoratif du site (spec 004) : la variante de l'accueil (registre « Flux », voir
// src/lib/truchet/build.ts) et les frises et vignettes (registre « Spaghetti »). Tout est généré au
// build, sans couleur : le style vient des jetons --motif-1 et --motif-2.
import { variante } from './truchet/build';
import { FORMES_RETENUES, FORME_PAR_DEFAUT, formeDe } from './truchet/forms';
import { seedFrom } from './truchet/prng';
import { renderSpaghetti } from './truchet/spaghetti';

export { FORME_PAR_DEFAUT, seedFrom };

/** Variante servie dans la page d'accueil : la forme par défaut, affichée sans script. */
export const varianteParDefaut = () => variante(formeDe(FORME_PAR_DEFAUT));

/** Identifiants des formes tirables au hasard, séparés par des espaces (attribut data-formes). */
export const formesTirables = (): string => FORMES_RETENUES.map((forme) => forme.id).join(' ');

/** Graine fixe des décorations qui ne dépendent d'aucun titre. */
export const GRAINE_DECORATION = 20261128;

/** Petit pavage décoratif propre à un titre, pour illustrer une réalisation sans image à publier. */
export function renderVignette(title: string): string {
  return renderSpaghetti({ cols: 8, rows: 4, seed: seedFrom(title) });
}

/** Frise large et basse (en-tête de plaque, bandeau d'appel à l'action), propre à un titre. */
export function renderFrise(title: string): string {
  return renderSpaghetti({ cols: 16, rows: 2, seed: seedFrom(title) });
}
