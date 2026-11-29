import { describe, expect, it } from 'vitest';
import { buildDescription, buildJsonLd, buildTitle } from '../../src/lib/seo';
import type { Profile } from '../../src/lib/schemas';

const profile: Profile = {
  name: 'Maxime S.',
  identityLine: 'Maxime S., ingénieur logiciel fullstack à Bordeaux.',
  knowsAbout: ['PHP', 'Laravel', 'Symfony', 'Vue.js'],
  title: 'Ingénieur logiciel fullstack',
  location: 'Bordeaux, France',
  tagline: 'Une offre.',
  remoteNote: 'Full remote possible',
  since: 2010,
  summary: ['Un résumé.'],
  links: [
    { label: 'GitHub', url: 'https://github.com/exemple' },
    { label: 'Profil LinkedIn', url: 'https://www.linkedin.com/in/exemple/' },
  ],
};

describe('buildTitle', () => {
  it('contient le nom, le lieu et une technologie, en 70 caractères au plus', () => {
    const title = buildTitle(profile);
    expect(title).toContain('Maxime S.');
    expect(title).toContain('Bordeaux');
    expect(profile.knowsAbout.some((tech) => title.includes(tech))).toBe(true);
    expect(title.length).toBeLessThanOrEqual(70);
  });
  it('n’emploie pas le mot freelance', () => {
    expect(buildTitle(profile)).not.toMatch(/freelance/i);
  });
});

describe('buildDescription', () => {
  it('fait de 120 à 160 caractères, avec le lieu, les missions et les technologies', () => {
    const description = buildDescription(profile);
    expect(description.length).toBeGreaterThanOrEqual(120);
    expect(description.length).toBeLessThanOrEqual(160);
    expect(description).toContain('Bordeaux');
    expect(description).toContain('missions');
    expect(description).toContain('Laravel');
    expect(description).not.toMatch(/freelance/i);
  });
});

describe('buildJsonLd', () => {
  const data = buildJsonLd({
    profile,
    education: [{ degree: 'd', institution: 'ENSEIRB-MATMECA', startYear: 2006, endYear: 2009 }],
    siteUrl: 'https://exemple.fr/',
  });
  const graph = data['@graph'] as Array<Record<string, unknown>>;
  const person = graph.find((node) => node['@type'] === 'Person');

  it('décrit la personne avec identifiant, compétences, lieu, formation et profils', () => {
    expect(person?.['@id']).toBe('https://exemple.fr/#personne');
    expect(person?.['name']).toBe('Maxime S.');
    expect(person?.['knowsAbout']).toEqual(profile.knowsAbout);
    expect(person?.['homeLocation']).toMatchObject({ address: { addressLocality: 'Bordeaux' } });
    expect(person?.['alumniOf']).toEqual([
      { '@type': 'EducationalOrganization', name: 'ENSEIRB-MATMECA' },
    ]);
    expect(person?.['sameAs']).toContain('https://www.linkedin.com/in/exemple/');
  });
  it('ajoute WebSite et ProfilePage rattachée à la personne', () => {
    expect(graph.map((node) => node['@type'])).toEqual(['Person', 'WebSite', 'ProfilePage']);
    expect(graph[2]?.['mainEntity']).toEqual({ '@id': 'https://exemple.fr/#personne' });
  });
  it('ne publie pas de surnom alternatif', () => {
    expect(JSON.stringify(data)).not.toContain('alternateName');
  });
});
