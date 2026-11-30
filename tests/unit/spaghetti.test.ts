import { describe, expect, it } from 'vitest';
import { renderSpaghetti, tuilesSpaghetti } from '../../src/lib/truchet/spaghetti';

const OPTIONS = [
  { cols: 16, rows: 2, seed: 20261128 },
  { cols: 8, rows: 4, seed: 20261128 },
  { cols: 8, rows: 4, seed: 7 },
  { cols: 24, rows: 3, seed: 99 },
];

const MOTIFS = ['eventail', 'eventail-masque', 'demi', 'cercle', 'demi-masque'];

describe.each(OPTIONS)('Spaghetti $cols × $rows (graine $seed)', (options) => {
  const tuiles = tuilesSpaghetti(options);

  it('est déterministe : même graine, même grille et même dessin', () => {
    expect(tuilesSpaghetti(options)).toEqual(tuiles);
    expect(renderSpaghetti(options)).toBe(renderSpaghetti(options));
  });

  it('couvre toute la grille sans aucun recouvrement (Spaghetti.x, Spaghetti.y, Spaghetti.n)', () => {
    const occupation = new Map<string, number>();
    for (const tuile of tuiles) {
      expect([1, 2, 3]).toContain(tuile.n);
      expect(tuile.x).toBeGreaterThanOrEqual(0);
      expect(tuile.y).toBeGreaterThanOrEqual(0);
      expect(tuile.x + tuile.n).toBeLessThanOrEqual(options.cols);
      expect(tuile.y + tuile.n).toBeLessThanOrEqual(options.rows);
      for (let dy = 0; dy < tuile.n; dy++) {
        for (let dx = 0; dx < tuile.n; dx++) {
          const cle = `${tuile.x + dx},${tuile.y + dy}`;
          occupation.set(cle, (occupation.get(cle) ?? 0) + 1);
        }
      }
    }
    expect(occupation.size).toBe(options.cols * options.rows);
    for (const fois of occupation.values()) expect(fois).toBe(1);
  });

  it('tire le dessin dans la liste prévue (Spaghetti.motif) et tourne de 0, 90, 180 ou 270° (Spaghetti.rot)', () => {
    for (const tuile of tuiles) {
      expect(MOTIFS).toContain(tuile.motif);
      expect([0, 90, 180, 270]).toContain(tuile.rot);
    }
  });

  it('mêle plusieurs dessins', () => {
    if (options.cols * options.rows >= 32) {
      expect(new Set(tuiles.map((tuile) => tuile.motif)).size).toBeGreaterThanOrEqual(3);
    }
  });
});

describe('renderSpaghetti', () => {
  const svg = renderSpaghetti({ cols: 8, rows: 4, seed: 20261128 });

  it('change avec la graine', () => {
    expect(renderSpaghetti({ cols: 8, rows: 4, seed: 1 })).not.toBe(svg);
  });
  it('produit un SVG décoratif sans couleur écrite en dur', () => {
    expect(svg.startsWith('<svg')).toBe(true);
    expect(svg).toContain('aria-hidden="true"');
    expect(svg).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(svg).not.toMatch(/rgb|hsl/i);
    expect(svg).not.toMatch(/\sfill=|\sstroke=/);
  });
  it('ne contient ni texte, ni script, ni lien, ni image', () => {
    expect(svg).not.toMatch(/<text|<script|<image|href=/i);
  });
  it('reste léger : une vignette tient dans 12 Ko, une frise dans 8 Ko', () => {
    expect(svg.length).toBeLessThanOrEqual(12_000);
    expect(renderSpaghetti({ cols: 16, rows: 2, seed: 20261128 }).length).toBeLessThanOrEqual(
      8_000,
    );
  });
});
