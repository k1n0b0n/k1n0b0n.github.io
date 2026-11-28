import { describe, expect, it } from 'vitest';
import { generateTiles, renderMotif } from '../../src/lib/motif';

const options = { cols: 12, rows: 8, seed: 20261128 };

describe('generateTiles', () => {
  it('est déterministe : même graine, même sortie', () => {
    expect(generateTiles(options)).toEqual(generateTiles(options));
    expect(renderMotif(options)).toBe(renderMotif(options));
  });
  it('change avec la graine', () => {
    expect(generateTiles({ ...options, seed: 1 })).not.toEqual(generateTiles(options));
  });
  it('place une tuile par case, dans la grille', () => {
    const tiles = generateTiles(options);
    expect(tiles).toHaveLength(options.cols * options.rows);
    for (const tile of tiles) {
      expect(tile.col).toBeGreaterThanOrEqual(0);
      expect(tile.col).toBeLessThan(options.cols);
      expect(tile.row).toBeGreaterThanOrEqual(0);
      expect(tile.row).toBeLessThan(options.rows);
      expect([0, 1, 2, 3]).toContain(tile.corner);
      expect(['triangle', 'disque']).toContain(tile.shape);
    }
  });
  it('mélange les deux formes', () => {
    const shapes = new Set(generateTiles(options).map((tile) => tile.shape));
    expect(shapes.size).toBe(2);
  });
});

describe('renderMotif', () => {
  const svg = renderMotif(options);
  it('produit un SVG sans couleur écrite en dur', () => {
    expect(svg.startsWith('<svg')).toBe(true);
    expect(svg).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(svg).not.toMatch(/rgb|hsl/i);
    expect(svg).not.toMatch(/\sfill=|\sstroke=/);
  });
  it('reste sous 15 Ko et ne contient ni texte ni script', () => {
    expect(svg.length).toBeLessThanOrEqual(15_000);
    expect(svg).not.toMatch(/<text|<script|<image|href=/i);
  });
});
