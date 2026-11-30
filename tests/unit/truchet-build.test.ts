import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import {
  ARRIVEE_FIN,
  OCTETS_GZ_MAX,
  PIVOTS,
  PIVOT_DEBUT,
  PIVOT_DUREE,
  PIVOT_PAS,
  construire,
  variante,
  type Piece,
  type Variante,
} from '../../src/lib/truchet/build';
import { FORMES, SIDES, rotationDe, type FormeDef } from '../../src/lib/truchet/forms';
import { at, geo, tonsDeBordure } from '../../src/lib/truchet/geometry';
import { decalageDUnCran, estVivante, tourner } from '../../src/lib/truchet/matching';

/** Empreinte du dessin de toutes les pièces : un changement de flux aléatoire la modifie. */
const DESSINS_FIGES: Record<string, string> = {
  c2: '454f9a6e2d71b1be',
  c3: 'a6ecc632f585e0af',
  c4: '3a979409927e054e',
  h1: '44ca7cdc65f5f9c9',
  h2: 'b9741bfd7ef32580',
  h3: 'f87f68e5300ceb9d',
  h4: '1ade3fa137fe144a',
  t2: '7afa968cccc8a6df',
  t4: '97aaf9b1a54d8da8',
  t6: '441c4069cfc64673',
};

const dessin = (piece: Piece) =>
  piece.faces
    .filter((face) => face.couleur === 1)
    .map((face) => face.d)
    .join('');

const cle = (x: number, y: number) => `${Math.round(x * 1000)},${Math.round(y * 1000)}`;

/** Tons des côtés d'une pièce : m + 1 segments par côté (moitié de coin, segments, moitié de coin). */
function tonsDesCotes(forme: FormeDef, piece: Piece): number[][] {
  const { kind, m } = forme;
  const n = SIDES[kind];
  const N = n * m;
  const tons = tonsDeBordure(geo(kind, m, piece.up), piece.appariement, piece.c0);
  return Array.from({ length: n }, (_, k) =>
    Array.from({ length: m + 1 }, (_, j) => at(tons, (((k * m + j - 1) % N) + N) % N)),
  );
}

describe.each(FORMES)('variante $id', (forme) => {
  const v: Variante = variante(forme);
  const { kind, m } = forme;

  it('est identique d’un build à l’autre (même graine) et mise en cache', () => {
    expect(construire(forme).html).toBe(v.html);
    expect(variante(forme)).toBe(v);
  });

  it('garde le dessin figé de chaque pièce (flux aléatoires inchangés)', () => {
    const empreinte = createHash('sha256').update(v.pieces.map(dessin).join('|')).digest('hex');
    expect(empreinte.slice(0, 16)).toBe(DESSINS_FIGES[forme.id]);
  });

  it('compte de 76 à 384 pièces et un cadre de rapport 3 / 2 (Variante.pieces, Variante.ratio)', () => {
    expect(v.pieces.length).toBeGreaterThanOrEqual(76);
    expect(v.pieces.length).toBeLessThanOrEqual(384);
    expect(v.html).toContain(`data-n="${v.pieces.length}"`);
    expect(v.ratio).toBe(1.5);
  });

  it('ne contient ni couleur, ni texte, ni script, ni lien (Variante.html)', () => {
    expect(v.html.startsWith('<figure class="fig"')).toBe(true);
    expect(v.html).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(v.html).not.toMatch(/rgb|hsl/i);
    expect(v.html).not.toMatch(/\sfill=|\sstroke=/);
    expect(v.html).not.toMatch(/<text|<script|<image|href=|<style/i);
  });

  it('masque chaque svg aux technologies d’assistance', () => {
    const svgs = v.html.match(/<svg\b[^>]*>/g) ?? [];
    expect(svgs).toHaveLength(v.pieces.length);
    for (const svg of svgs) expect(svg).toContain('aria-hidden="true"');
  });

  it('pèse au plus 8 000 octets compressés (Variante.octetsGz)', () => {
    expect(v.octetsGz).toBeGreaterThan(0);
    expect(v.octetsGz).toBeLessThanOrEqual(OCTETS_GZ_MAX);
  });

  it('ne laisse aucune pièce sans effet : un cran change toujours le dessin (FR-027, SC-010, Piece.vivante)', () => {
    const cran = decalageDUnCran(forme);
    for (const piece of v.pieces) {
      expect(piece.vivante).toBe(true);
      expect(estVivante(piece.appariement, forme)).toBe(true);
      const tournee = tourner(piece.appariement, cran);
      expect(tournee.join(',')).not.toBe(piece.appariement.join(','));
    }
  });

  it('apparie sans croisement les points de la bordure (Piece.appariement)', () => {
    const N = SIDES[kind] * m;
    for (const piece of v.pieces) {
      const mt = piece.appariement;
      expect(mt).toHaveLength(N);
      for (let i = 0; i < N; i++) {
        expect(at(mt, at(mt, i))).toBe(i);
        expect(at(mt, i)).not.toBe(i);
      }
      for (let a = 0; a < N; a++) {
        for (let c = a + 1; c < N; c++) {
          const b = at(mt, a);
          const d = at(mt, c);
          if (b <= a || d <= c || c > b) continue;
          // deux accords (a, b) et (c, d) avec a < c < b : d doit rester entre a et b.
          expect(d).toBeLessThan(b);
        }
      }
    }
  });

  it('fait pivoter vingt pièces à l’arrivée, départs échelonnés, au plus 8 en même temps (Piece.w, Piece.r)', () => {
    const pivots = v.pieces.filter((piece) => piece.w !== undefined);
    expect(pivots).toHaveLength(PIVOTS);
    const departs = pivots.map((piece) => piece.w ?? 0).sort((a, b) => a - b);
    expect(new Set(departs).size).toBe(PIVOTS);
    departs.forEach((depart, rang) =>
      expect(depart).toBeCloseTo(PIVOT_DEBUT + rang * PIVOT_PAS, 3),
    );
    expect(ARRIVEE_FIN).toBeLessThanOrEqual(3.9);
    expect((departs.at(-1) ?? 0) + PIVOT_DUREE).toBeLessThanOrEqual(3.9);
    let maximum = 0;
    for (const debut of departs) {
      const actifs = departs.filter((d) => d <= debut && debut < d + PIVOT_DUREE).length;
      maximum = Math.max(maximum, actifs);
    }
    expect(maximum).toBeLessThanOrEqual(8);
    for (const piece of pivots) expect(piece.r).toBe(rotationDe(forme).pas);
  });

  it('donne à chaque pièce un rang de cascade de 0 à 20 et un sens de défilement de ±1 (Piece.d, Piece.sens)', () => {
    for (const piece of v.pieces) {
      expect(Number.isInteger(piece.d)).toBe(true);
      expect(piece.d).toBeGreaterThanOrEqual(0);
      expect(piece.d).toBeLessThanOrEqual(20);
      expect([-1, 1]).toContain(piece.sens);
    }
  });

  it('raccorde les tons de chaque pièce à ceux de ses voisines, pour chaque rotation autorisée (FR-026)', () => {
    const n = SIDES[kind];
    const { tours } = rotationDe(forme);
    const cotesParPas = decalageDUnCran(forme) / m;
    const parCentre = new Map(v.pieces.map((piece) => [cle(piece.cx, piece.cy), piece]));
    const geometries = new Map(v.pieces.map((piece) => [piece, geo(kind, m, piece.up)]));
    let comparaisons = 0;
    for (const piece of v.pieces) {
      const G = at(
        [...geometries.entries()].filter(([p]) => p === piece),
        0,
      )[1];
      const cotes = tonsDesCotes(forme, piece);
      for (let k = 0; k < n; k++) {
        const A = at(G.V, k);
        const B = at(G.V, (k + 1) % n);
        const milieu: [number, number] = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
        const voisine = parCentre.get(cle(piece.cx + 2 * milieu[0], piece.cy + 2 * milieu[1]));
        if (!voisine) continue;
        const Gv = geo(kind, m, voisine.up);
        const kv = Array.from({ length: n }, (_, i) => i).find((i) => {
          const a = at(Gv.V, i);
          const b = at(Gv.V, (i + 1) % n);
          return Math.hypot((a[0] + b[0]) / 2 + milieu[0], (a[1] + b[1]) / 2 + milieu[1]) < 1e-6;
        });
        expect(kv).toBeDefined();
        const cotesVoisine = tonsDesCotes(forme, voisine);
        for (let t = 0; t < tours; t++) {
          const source = (((k - t * cotesParPas) % n) + n) % n;
          const mien = at(cotes, source);
          const sien = at(cotesVoisine, kv ?? 0);
          for (let j = 0; j <= m; j++) {
            expect(at(mien, j), `pièce ${piece.i},${piece.j} côté ${k} tour ${t}`).toBe(
              at(sien, m - j),
            );
          }
          comparaisons++;
        }
      }
    }
    expect(comparaisons).toBeGreaterThan(0);
  });
});
