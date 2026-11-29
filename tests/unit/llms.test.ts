import { describe, expect, it } from 'vitest';
import { buildLlmsTxt } from '../../src/lib/llms';

const text = buildLlmsTxt({
  profile: {
    name: 'Maxime S.',
    identityLine: 'Maxime S., ingénieur logiciel fullstack à Bordeaux.',
    knowsAbout: ['PHP', 'Laravel', 'Vue.js'],
    title: 'Ingénieur logiciel fullstack',
    location: 'Bordeaux, France',
    tagline: 'Une offre.',
    story: 'Un parcours.',
    since: 2010,
    summary: ['Un résumé.'],
    links: [
      { label: 'GitHub', url: 'https://github.com/exemple' },
      { label: 'Profil LinkedIn', url: 'https://www.linkedin.com/in/exemple/' },
    ],
  },
  offer: {
    headline: 'Une offre sur-mesure.',
    openness: 'Ouvert à une mission.',
    modes: ['À distance'],
  },
  services: [{ title: 'Service A', need: 'Un besoin.', deliverables: ['x'], order: 1 }],
  achievements: [
    {
      title: 'Réalisation A',
      client: 'Client A',
      location: 'Bordeaux',
      start: '2024-01',
      need: 'Besoin.',
      action: 'Action.',
      result: 'Résultat.',
      technologies: ['PHP'],
      proof: { label: 'Code', url: 'https://github.com/exemple/a' },
      order: 1,
    },
  ],
  brief: {
    headline: 'h',
    pitch: 'p',
    responseTime: 'Sous 48 heures ouvrées',
    steps: [
      { title: 'a', text: 'a' },
      { title: 'b', text: 'b' },
      { title: 'c', text: 'c' },
    ],
    subject: 's',
    bodyPrompts: ['a', 'b', 'c'],
  },
  email: 'contact@example.invalid',
  siteUrl: 'https://exemple.fr/',
});

describe('buildLlmsTxt', () => {
  it('commence par le nom public et la phrase d’identité', () => {
    expect(text.startsWith('# Maxime S.\n\n> Maxime S., ingénieur')).toBe(true);
  });
  it('liste offre, services, réalisations, liens et contact', () => {
    for (const part of ['## Offre', '## Services', '## Réalisations', '## Liens', '## Contact']) {
      expect(text).toContain(part);
    }
    expect(text).toContain('Service A');
    expect(text).toContain('Client A, Bordeaux, 2024');
    expect(text).toContain('https://github.com/exemple/a');
    expect(text).toContain('https://www.linkedin.com/in/exemple/');
    expect(text).toContain('sous 48 heures ouvrées');
    expect(text).toContain('contact@example.invalid');
  });
  it('n’emploie pas le mot freelance', () => {
    expect(text).not.toMatch(/freelance/i);
  });
});
