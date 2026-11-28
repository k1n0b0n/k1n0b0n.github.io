import { describe, expect, it } from 'vitest';
import { evaluateBudget, externalReferences, findResources } from '../../scripts/check-budget.mjs';

const html = `<!doctype html><html><head>
<link rel="preload" href="/_astro/geist.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/_astro/index.css">
<link rel="canonical" href="https://k1n0b0n.github.io/">
<meta property="og:image" content="https://k1n0b0n.github.io/og-image.png">
<script type="application/ld+json">{"url":"https://exemple.org"}</script>
</head><body><a href="https://github.com/k1n0b0n">GitHub</a><img src="/a.svg" alt=""></body></html>`;

describe('findResources', () => {
  it('liste les ressources chargées, pas les liens ni les métadonnées', () => {
    expect(findResources(html)).toEqual(['/_astro/geist.woff2', '/_astro/index.css', '/a.svg']);
  });
});

describe('externalReferences', () => {
  it('accepte les ressources du même site', () => {
    expect(externalReferences(html, '')).toEqual([]);
  });
  it('refuse une ressource chargée depuis un tiers', () => {
    const tiers = `<link rel="stylesheet" href="https://fonts.googleapis.com/css"><script src="//cdn.exemple.org/a.js"></script>`;
    expect(externalReferences(tiers, '')).toEqual([
      'https://fonts.googleapis.com/css',
      '//cdn.exemple.org/a.js',
    ]);
  });
  it('refuse une url() absolue dans le CSS', () => {
    expect(externalReferences('', "a{background:url('https://x.org/i.png')}")).toEqual([
      'https://x.org/i.png',
    ]);
    expect(externalReferences('', 'a{background:url(/local.png)}')).toEqual([]);
  });
});

describe('evaluateBudget', () => {
  const ok = {
    bytes: 100_000,
    requests: 5,
    external: [],
    fonts: [{ file: 'a.woff2', bytes: 29_000 }],
  };
  it('passe dans le budget', () => {
    expect(evaluateBudget(ok)).toEqual([]);
  });
  it('refuse plus de 150 Ko', () => {
    expect(evaluateBudget({ ...ok, bytes: 150_001 })).toHaveLength(1);
    expect(evaluateBudget({ ...ok, bytes: 150_000 })).toEqual([]);
  });
  it('refuse plus de 10 requêtes', () => {
    expect(evaluateBudget({ ...ok, requests: 11 })).toHaveLength(1);
    expect(evaluateBudget({ ...ok, requests: 10 })).toEqual([]);
  });
  it('refuse toute référence externe', () => {
    expect(evaluateBudget({ ...ok, external: ['https://x.org/a.js'] })).toHaveLength(1);
  });
  it('refuse plus de 2 polices ou plus de 90 Ko de polices', () => {
    const f = { file: 'x.woff2', bytes: 10_000 };
    expect(evaluateBudget({ ...ok, fonts: [f, f, f] })).toHaveLength(1);
    expect(evaluateBudget({ ...ok, fonts: [{ file: 'x.woff2', bytes: 90_001 }] })).toHaveLength(1);
  });
});
