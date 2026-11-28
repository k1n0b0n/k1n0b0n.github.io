import { describe, expect, it } from 'vitest';
import {
  educationSchema,
  experienceSchema,
  expertiseDomainSchema,
  expertiseListSchema,
  linkSchema,
  openSourceSchema,
  profileSchema,
} from '../../src/lib/schemas';

const link = { label: 'GitHub', url: 'https://github.com/exemple' };
const profile = {
  pseudonym: 'K1n0b0n',
  title: 'Ingénieur logiciel fullstack',
  location: 'Bordeaux',
  tagline: 'Des produits web durables.',
  summary: ['Un paragraphe.'],
  links: [link],
};

describe('Profile', () => {
  it('accepte un profil valide', () => {
    expect(profileSchema.safeParse(profile).success).toBe(true);
  });
  it.each(['pseudonym', 'title', 'location', 'tagline'] as const)('refuse %s vide', (champ) => {
    expect(profileSchema.safeParse({ ...profile, [champ]: '' }).success).toBe(false);
  });
  it('refuse une accroche de plus de 200 caractères', () => {
    expect(profileSchema.safeParse({ ...profile, tagline: 'x'.repeat(201) }).success).toBe(false);
    expect(profileSchema.safeParse({ ...profile, tagline: 'x'.repeat(200) }).success).toBe(true);
  });
  it('exige de 1 à 3 paragraphes de résumé', () => {
    expect(profileSchema.safeParse({ ...profile, summary: [] }).success).toBe(false);
    expect(profileSchema.safeParse({ ...profile, summary: ['a', 'b', 'c', 'd'] }).success).toBe(
      false,
    );
  });
  it('exige au moins un lien', () => {
    expect(profileSchema.safeParse({ ...profile, links: [] }).success).toBe(false);
  });
});

describe('Link', () => {
  it('exige un libellé non vide et une URL https', () => {
    expect(linkSchema.safeParse(link).success).toBe(true);
    expect(linkSchema.safeParse({ ...link, label: '' }).success).toBe(false);
    expect(linkSchema.safeParse({ ...link, url: 'http://exemple.org' }).success).toBe(false);
    expect(linkSchema.safeParse({ ...link, url: 'pas une url' }).success).toBe(false);
  });
});

describe('ExpertiseDomain', () => {
  const domaine = { name: 'Backend', skills: ['PHP', 'Laravel'], order: 1 };
  it('accepte un domaine valide', () => {
    expect(expertiseDomainSchema.safeParse(domaine).success).toBe(true);
  });
  it('refuse un nom vide, aucune compétence ou des doublons', () => {
    expect(expertiseDomainSchema.safeParse({ ...domaine, name: '' }).success).toBe(false);
    expect(expertiseDomainSchema.safeParse({ ...domaine, skills: [] }).success).toBe(false);
    expect(expertiseDomainSchema.safeParse({ ...domaine, skills: ['PHP', 'PHP'] }).success).toBe(
      false,
    );
  });
  it('exige des noms et des ordres uniques dans la liste', () => {
    const b = { name: 'Frontend', skills: ['Vue.js'], order: 2 };
    expect(expertiseListSchema.safeParse([domaine, b]).success).toBe(true);
    expect(expertiseListSchema.safeParse([domaine, { ...b, name: 'Backend' }]).success).toBe(false);
    expect(expertiseListSchema.safeParse([domaine, { ...b, order: 1 }]).success).toBe(false);
  });
});

describe('Experience', () => {
  const exp = {
    role: 'Développeur backend senior',
    organization: 'Entreprise, Bordeaux',
    start: '2025-11',
    end: '2026-10',
    summary: 'Flux entre applications du système d’information.',
  };
  it('accepte une expérience valide, avec ou sans fin', () => {
    expect(experienceSchema.safeParse(exp).success).toBe(true);
    const { end: _fin, ...enCours } = exp;
    expect(experienceSchema.safeParse(enCours).success).toBe(true);
  });
  it('refuse un mois invalide', () => {
    expect(experienceSchema.safeParse({ ...exp, start: '2025-13' }).success).toBe(false);
    expect(experienceSchema.safeParse({ ...exp, start: '2025/11' }).success).toBe(false);
  });
  it('refuse une fin antérieure au début', () => {
    expect(experienceSchema.safeParse({ ...exp, end: '2025-10' }).success).toBe(false);
  });
  it('limite le résumé à 280 caractères', () => {
    expect(experienceSchema.safeParse({ ...exp, summary: 'x'.repeat(281) }).success).toBe(false);
    expect(experienceSchema.safeParse({ ...exp, summary: 'x'.repeat(280) }).success).toBe(true);
  });
  it('refuse un rôle ou une organisation vide', () => {
    expect(experienceSchema.safeParse({ ...exp, role: '' }).success).toBe(false);
    expect(experienceSchema.safeParse({ ...exp, organization: '' }).success).toBe(false);
  });
});

describe('Education', () => {
  const edu = {
    degree: 'Diplôme d’ingénieur',
    institution: 'École',
    startYear: 2006,
    endYear: 2009,
  };
  it('accepte une formation valide', () => {
    expect(educationSchema.safeParse(edu).success).toBe(true);
  });
  it('exige des années à 4 chiffres et une fin ≥ début', () => {
    expect(educationSchema.safeParse({ ...edu, startYear: 99 }).success).toBe(false);
    expect(educationSchema.safeParse({ ...edu, endYear: 2005 }).success).toBe(false);
  });
  it('refuse un diplôme ou un établissement vide', () => {
    expect(educationSchema.safeParse({ ...edu, degree: '' }).success).toBe(false);
    expect(educationSchema.safeParse({ ...edu, institution: '' }).success).toBe(false);
  });
});

describe('OpenSourceContribution', () => {
  const oss = {
    project: 'Projet',
    description: 'Une application.',
    contribution: 'Correctifs fusionnés.',
    url: 'https://github.com/exemple/projet',
  };
  it('accepte une contribution valide', () => {
    expect(openSourceSchema.safeParse(oss).success).toBe(true);
  });
  it('exige une URL https et des champs non vides', () => {
    expect(openSourceSchema.safeParse({ ...oss, url: 'http://exemple.org' }).success).toBe(false);
    expect(openSourceSchema.safeParse({ ...oss, project: '' }).success).toBe(false);
    expect(openSourceSchema.safeParse({ ...oss, description: '' }).success).toBe(false);
    expect(openSourceSchema.safeParse({ ...oss, contribution: '' }).success).toBe(false);
  });
});
