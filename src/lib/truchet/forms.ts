// Les dix formes du pavage de l'accueil : carré, hexagone ou triangle, avec un nombre de points de
// raccord par côté (m). Grille « ×2 » : le nombre de colonnes est déjà doublé.
// Voir specs/004-visual-identity/data-model.md (FormeDef).

export type Kind = 'carre' | 'hexa' | 'tri';
export type FormeId = 'c2' | 'c3' | 'c4' | 'h1' | 'h2' | 'h3' | 'h4' | 't2' | 't4' | 't6';

export interface FormeDef {
  /** Identifiant unique ; sert de nom de fichier (`/motif/<id>.html`). */
  id: FormeId;
  nom: string;
  /** Forme de la pièce. */
  kind: Kind;
  /** Points de raccord par côté. */
  m: number;
  /** Colonnes de la grille (déjà doublées). */
  cols: number;
  /** Graine fixe de la variante (un changement volontaire est documenté dans la spec). */
  seed: number;
  /** Vrai pour la forme servie dans la page ; une seule forme. */
  defaut: boolean;
  /** Faux si la mesure du coût écarte la forme : elle n'est alors ni émise ni tirée. */
  retenue: boolean;
}

const SEED = 20261128;

export const FORMES: readonly FormeDef[] = [
  {
    id: 'c2',
    nom: 'Carré, 2 sections',
    kind: 'carre',
    m: 2,
    cols: 24,
    seed: SEED,
    defaut: false,
    retenue: true,
  },
  {
    id: 'c3',
    nom: 'Carré, 3 sections',
    kind: 'carre',
    m: 3,
    cols: 18,
    seed: SEED,
    defaut: false,
    retenue: true,
  },
  {
    id: 'c4',
    nom: 'Carré, 4 sections',
    kind: 'carre',
    m: 4,
    cols: 14,
    seed: SEED,
    defaut: false,
    retenue: true,
  },
  {
    id: 'h1',
    nom: 'Hexagone, 1 section',
    kind: 'hexa',
    m: 1,
    cols: 16,
    seed: SEED,
    defaut: false,
    retenue: true,
  },
  {
    id: 'h2',
    nom: 'Hexagone, 2 sections',
    kind: 'hexa',
    m: 2,
    cols: 14,
    seed: SEED,
    defaut: true,
    retenue: true,
  },
  {
    id: 'h3',
    nom: 'Hexagone, 3 sections',
    kind: 'hexa',
    m: 3,
    cols: 11,
    seed: SEED,
    defaut: false,
    retenue: true,
  },
  {
    id: 'h4',
    nom: 'Hexagone, 4 sections',
    kind: 'hexa',
    m: 4,
    cols: 9,
    seed: SEED,
    defaut: false,
    retenue: true,
  },
  {
    id: 't2',
    nom: 'Triangle, 2 sections',
    kind: 'tri',
    m: 2,
    cols: 12,
    seed: SEED,
    defaut: false,
    retenue: true,
  },
  {
    id: 't4',
    nom: 'Triangle, 4 sections',
    kind: 'tri',
    m: 4,
    cols: 8,
    seed: SEED,
    defaut: false,
    retenue: true,
  },
  {
    id: 't6',
    nom: 'Triangle, 6 sections',
    kind: 'tri',
    m: 6,
    cols: 6,
    seed: SEED,
    defaut: false,
    retenue: true,
  },
];

/** Nombre de côtés de chaque pièce. */
export const SIDES: Record<Kind, number> = { carre: 4, hexa: 6, tri: 3 };

export const FORME_PAR_DEFAUT: FormeId = 'h2';

/** Formes émises au build et tirables au hasard (la forme par défaut en fait toujours partie). */
export const FORMES_RETENUES: readonly FormeDef[] = FORMES.filter((forme) => forme.retenue);

export function formeDe(id: string): FormeDef {
  const forme = FORMES.find((candidate) => candidate.id === id);
  if (!forme) throw new Error(`Forme inconnue : ${id}`);
  return forme;
}

export interface Rotation {
  /** Angle d'un cran, en degrés. */
  pas: number;
  /** Nombre de positions distinctes d'une pièce (360 / pas). */
  tours: number;
}

/**
 * Rotations autorisées : avec un nombre pair de points par côté, chaque pas garde les tons raccordés
 * (carré 90°, hexagone 60°) ; avec un nombre impair, chaque pas les inverse et seuls les doubles pas
 * restent valides (carré 180°, hexagone 120°). Le triangle tourne de 120° (nombre pair obligatoire).
 */
export function rotationDe(forme: Pick<FormeDef, 'kind' | 'm'>): Rotation {
  if (forme.kind === 'tri') {
    if (forme.m % 2 !== 0) {
      throw new Error(
        'Un triangle exige un nombre pair de points par côté (aucun appariement sinon).',
      );
    }
    return { pas: 120, tours: 3 };
  }
  const cotes = SIDES[forme.kind];
  const pas = forme.m % 2 === 0 ? 360 / cotes : 720 / cotes;
  return { pas, tours: 360 / pas };
}
