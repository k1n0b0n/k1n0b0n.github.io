import { describe, expect, it } from 'vitest';
import {
  FORME_PAR_DEFAUT,
  formesTirables,
  renderFrise,
  renderVignette,
  varianteParDefaut,
} from '../../src/lib/motif';

describe('variante de l’accueil', () => {
  it('est l’hexagone à 2 sections, identique d’un appel à l’autre', () => {
    expect(FORME_PAR_DEFAUT).toBe('h2');
    expect(varianteParDefaut()).toBe(varianteParDefaut());
    expect(varianteParDefaut().html).toContain('data-key="h2"');
  });
  it('liste les dix formes tirables, la forme par défaut comprise', () => {
    const formes = formesTirables().split(' ');
    expect(formes).toHaveLength(10);
    expect(formes).toContain(FORME_PAR_DEFAUT);
  });
});

describe('renderVignette', () => {
  const svg = renderVignette('Application métier');

  it('est déterministe : un même titre garde la même vignette', () => {
    expect(renderVignette('Application métier')).toBe(svg);
  });
  it('change avec le titre', () => {
    expect(renderVignette('Autre réalisation')).not.toBe(svg);
  });
  it('produit un SVG décoratif sans couleur écrite en dur', () => {
    expect(svg.startsWith('<svg')).toBe(true);
    expect(svg).toContain('aria-hidden="true"');
    expect(svg).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(svg).not.toMatch(/rgb|hsl/i);
    expect(svg).not.toMatch(/\sfill=|\sstroke=/);
  });
  it('reste léger et ne contient ni texte ni script', () => {
    expect(svg.length).toBeLessThanOrEqual(12_000);
    expect(svg).not.toMatch(/<text|<script|<image|href=/i);
  });
});

describe('renderFrise', () => {
  it('est une frise large (16 × 2), déterministe et propre au titre', () => {
    const frise = renderFrise('Services');
    expect(frise).toContain('viewBox="0 0 16 2"');
    expect(renderFrise('Services')).toBe(frise);
    expect(renderFrise('Projets')).not.toBe(frise);
    expect(frise.length).toBeLessThanOrEqual(8_000);
  });
});
