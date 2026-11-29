// Pavage géométrique de l'accueil : une pièce simple (triangle ou quart de disque) posée dans
// chaque case d'une grille, à l'image d'un plan qui s'assemble. Généré au build, déterministe
// (même graine, même sortie), sans couleur : le style vient des jetons --motif-1 et --motif-2.

export type TileShape = 'triangle' | 'disque';
/** Coin occupé par la pièce : 0 haut-gauche, 1 haut-droit, 2 bas-droit, 3 bas-gauche. */
export type Corner = 0 | 1 | 2 | 3;

export interface MotifOptions {
  cols: number;
  rows: number;
  seed: number;
}

export interface Tile {
  col: number;
  row: number;
  shape: TileShape;
  corner: Corner;
}

/** Graine fixe du motif de l'accueil (le motif aléatoire à chaque chargement relève de la spec 003). */
export const MOTIF_OPTIONS: MotifOptions = { cols: 12, rows: 8, seed: 20261128 };

const CELL = 40;

/** Générateur pseudo-aléatoire mulberry32 : petit, rapide, reproductible. */
function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateTiles({ cols, rows, seed }: MotifOptions): Tile[] {
  const random = mulberry32(seed);
  const tiles: Tile[] = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      tiles.push({
        col,
        row,
        shape: random() < 0.5 ? 'triangle' : 'disque',
        corner: Math.floor(random() * 4) as Corner,
      });
    }
  }
  return tiles;
}

/** Pour chaque coin : le sommet de l'angle droit puis ses deux voisins, dans le sens horaire. */
const CORNERS: Record<Corner, [[number, number], [number, number], [number, number]]> = {
  0: [
    [0, 0],
    [1, 0],
    [0, 1],
  ],
  1: [
    [1, 0],
    [1, 1],
    [0, 0],
  ],
  2: [
    [1, 1],
    [0, 1],
    [1, 0],
  ],
  3: [
    [0, 1],
    [0, 0],
    [1, 1],
  ],
};

function tilePath(tile: Tile): string {
  const [c, a, b] = CORNERS[tile.corner].map(([x, y]) => [
    (tile.col + x) * CELL,
    (tile.row + y) * CELL,
  ]) as [[number, number], [number, number], [number, number]];
  const head = `M${c[0]} ${c[1]}L${a[0]} ${a[1]}`;
  return tile.shape === 'triangle'
    ? `${head}L${b[0]} ${b[1]}Z`
    : `${head}A${CELL} ${CELL} 0 0 1 ${b[0]} ${b[1]}Z`;
}

/**
 * SVG du motif. Le fond (classe m2) et les pièces (classe m1) sont stylés par le composant.
 * `--d` est le rang de la diagonale de chaque pièce : il règle la cascade au chargement.
 */
export function renderMotif(options: MotifOptions = MOTIF_OPTIONS): string {
  const width = options.cols * CELL;
  const height = options.rows * CELL;
  const pieces = generateTiles(options)
    .map((tile) => `<path class="m1" style="--d:${tile.col + tile.row}" d="${tilePath(tile)}"/>`)
    .join('');
  return (
    `<svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="xMidYMid slice" ` +
    `focusable="false" aria-hidden="true"><rect class="m2" width="${width}" height="${height}"/>` +
    `${pieces}</svg>`
  );
}

/** Graine stable tirée d'un texte (FNV-1a) : une même réalisation garde la même vignette. */
export function seedFrom(text: string): number {
  let hash = 2166136261;
  for (const char of text) {
    hash ^= char.codePointAt(0) ?? 0;
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** Petit pavage décoratif propre à un titre, pour illustrer une réalisation sans image à publier. */
export function renderVignette(title: string): string {
  return renderMotif({ cols: 8, rows: 4, seed: seedFrom(title) });
}
