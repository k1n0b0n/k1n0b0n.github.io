import { describe, expect, it } from 'vitest';
import {
  declarationSchema,
  educationSchema,
  experienceSchema,
  expertiseDomainSchema,
  expertiseListSchema,
  highlightListSchema,
  highlightSchema,
  achievementListSchema,
  achievementSchema,
  contactBriefSchema,
  linkSchema,
  offerSchema,
  serviceListSchema,
  serviceSchema,
  openSourceSchema,
  principleListSchema,
  principleSchema,
  profileSchema,
} from '../../src/lib/schemas';

const link = { label: 'GitHub', url: 'https://github.com/exemple' };
const linkedin = { label: 'Profil LinkedIn', url: 'https://www.linkedin.com/in/exemple/' };
const profile = {
  name: 'Maxime S.',
  identityLine: 'Ingénieur logiciel fullstack à Bordeaux.',
  knowsAbout: ['PHP', 'Laravel', 'Vue.js'],
  title: 'Ingénieur logiciel fullstack',
  location: 'Bordeaux',
  tagline: 'Des produits web durables.',
  story: 'Un parcours.',
  since: 2010,
  summary: ['Un paragraphe.'],
  links: [link, linkedin],
};

describe('Profile', () => {
  it('accepte un profil valide', () => {
    expect(profileSchema.safeParse(profile).success).toBe(true);
  });
  it.each(['name', 'identityLine', 'title', 'location', 'tagline', 'story'] as const)(
    'refuse %s vide',
    (champ) => {
      expect(profileSchema.safeParse({ ...profile, [champ]: '' }).success).toBe(false);
    },
  );
  it('refuse une accroche de plus de 240 caractères', () => {
    expect(profileSchema.safeParse({ ...profile, tagline: 'x'.repeat(241) }).success).toBe(false);
    expect(profileSchema.safeParse({ ...profile, tagline: 'x'.repeat(240) }).success).toBe(true);
  });
  it('limite story à 320 caractères', () => {
    expect(profileSchema.safeParse({ ...profile, story: 'x'.repeat(321) }).success).toBe(false);
    expect(profileSchema.safeParse({ ...profile, story: 'x'.repeat(320) }).success).toBe(true);
    expect(profileSchema.safeParse({ ...profile, story: '' }).success).toBe(false);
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

describe('Profile.since', () => {
  it('est une année à 4 chiffres', () => {
    expect(profileSchema.safeParse({ ...profile, since: 99 }).success).toBe(false);
    expect(profileSchema.safeParse({ ...profile, since: '2010' }).success).toBe(false);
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
    kind: 'contribution' as const,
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

describe('Project.kind et Project.technologies', () => {
  const projet = {
    project: 'Projet',
    description: 'Une application.',
    contribution: 'Projet personnel.',
    url: 'https://github.com/exemple/projet',
    kind: 'personal' as const,
  };
  it('exige un type personal ou contribution', () => {
    const { kind: _kind, ...sans } = projet;
    expect(openSourceSchema.safeParse(sans).success).toBe(false);
    expect(openSourceSchema.safeParse({ ...projet, kind: 'autre' }).success).toBe(false);
    expect(openSourceSchema.safeParse({ ...projet, kind: 'contribution' }).success).toBe(true);
  });
  it('accepte de 0 à 6 technologies sans doublon', () => {
    expect(openSourceSchema.safeParse(projet).success).toBe(true);
    expect(openSourceSchema.safeParse({ ...projet, technologies: ['PHP', 'Vue.js'] }).success).toBe(
      true,
    );
    expect(openSourceSchema.safeParse({ ...projet, technologies: ['PHP', 'PHP'] }).success).toBe(
      false,
    );
    expect(openSourceSchema.safeParse({ ...projet, technologies: [''] }).success).toBe(false);
    const sept = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];
    expect(openSourceSchema.safeParse({ ...projet, technologies: sept }).success).toBe(false);
  });
});

describe('Highlight', () => {
  const h = { title: 'Un code qui dure', text: 'Clean code et clean architecture.', order: 1 };
  it('limite le titre à 40 caractères et le texte à 160', () => {
    expect(highlightSchema.safeParse(h).success).toBe(true);
    expect(highlightSchema.safeParse({ ...h, title: '' }).success).toBe(false);
    expect(highlightSchema.safeParse({ ...h, title: 'x'.repeat(41) }).success).toBe(false);
    expect(highlightSchema.safeParse({ ...h, text: 'x'.repeat(161) }).success).toBe(false);
    expect(highlightSchema.safeParse({ ...h, text: 'x'.repeat(160) }).success).toBe(true);
  });
  it('exige exactement 3 entrées à ordre unique', () => {
    const trois = [1, 2, 3].map((order) => ({ ...h, order }));
    expect(highlightListSchema.safeParse(trois).success).toBe(true);
    expect(highlightListSchema.safeParse(trois.slice(0, 2)).success).toBe(false);
    expect(highlightListSchema.safeParse([...trois, { ...h, order: 4 }]).success).toBe(false);
    expect(highlightListSchema.safeParse([trois[0], trois[1], { ...h, order: 2 }]).success).toBe(
      false,
    );
  });
});

describe('Principle', () => {
  const p = { title: 'Partir du besoin', text: 'Le besoin fonctionnel d’abord.', order: 1 };
  it('limite le titre à 50 caractères et le texte à 200', () => {
    expect(principleSchema.safeParse(p).success).toBe(true);
    expect(principleSchema.safeParse({ ...p, title: 'x'.repeat(51) }).success).toBe(false);
    expect(principleSchema.safeParse({ ...p, text: 'x'.repeat(201) }).success).toBe(false);
    expect(principleSchema.safeParse({ ...p, text: '' }).success).toBe(false);
  });
  it('exige exactement 4 entrées à ordre unique', () => {
    const quatre = [1, 2, 3, 4].map((order) => ({ ...p, order }));
    expect(principleListSchema.safeParse(quatre).success).toBe(true);
    expect(principleListSchema.safeParse(quatre.slice(0, 3)).success).toBe(false);
    expect(principleListSchema.safeParse([...quatre, { ...p, order: 5 }]).success).toBe(false);
    expect(principleListSchema.safeParse([...quatre.slice(0, 3), { ...p, order: 3 }]).success).toBe(
      false,
    );
  });
});

describe('Declaration', () => {
  const d = {
    rgaaStatus: 'partial' as const,
    rgesnStatus: 'partial' as const,
    evaluatedOn: '2026-01-15',
    method: 'Auto-évaluation avec axe et Lighthouse, revue manuelle.',
    limits: ['Revue manuelle à effectuer.'],
    ecoIndex: 'A' as const,
  };
  it('accepte une déclaration valide', () => {
    expect(declarationSchema.safeParse(d).success).toBe(true);
  });
  it('limite les états à total, partial, none', () => {
    expect(declarationSchema.safeParse({ ...d, rgaaStatus: 'oui' }).success).toBe(false);
    expect(declarationSchema.safeParse({ ...d, rgesnStatus: 'total' }).success).toBe(true);
    expect(declarationSchema.safeParse({ ...d, rgesnStatus: 'none' }).success).toBe(true);
  });
  it('exige une date valide non postérieure à aujourd’hui', () => {
    expect(declarationSchema.safeParse({ ...d, evaluatedOn: '2026-13-01' }).success).toBe(false);
    expect(declarationSchema.safeParse({ ...d, evaluatedOn: '2026-02-30' }).success).toBe(false);
    expect(declarationSchema.safeParse({ ...d, evaluatedOn: '2999-01-01' }).success).toBe(false);
    expect(declarationSchema.safeParse({ ...d, evaluatedOn: '15/01/2026' }).success).toBe(false);
  });
  it('exige une méthode non vide, des limites non vides et un EcoIndex de A à G', () => {
    expect(declarationSchema.safeParse({ ...d, method: '' }).success).toBe(false);
    expect(declarationSchema.safeParse({ ...d, limits: [''] }).success).toBe(false);
    expect(declarationSchema.safeParse({ ...d, ecoIndex: 'H' }).success).toBe(false);
    const { limits: _l, ecoIndex: _e, ...minimal } = d;
    expect(declarationSchema.safeParse(minimal).success).toBe(true);
  });
});

describe('Profile (identité publique)', () => {
  it('limite name à 40 caractères et identityLine à 200', () => {
    expect(profileSchema.safeParse({ ...profile, name: 'x'.repeat(41) }).success).toBe(false);
    expect(profileSchema.safeParse({ ...profile, identityLine: 'x'.repeat(201) }).success).toBe(
      false,
    );
    expect(profileSchema.safeParse({ ...profile, identityLine: 'x'.repeat(200) }).success).toBe(
      true,
    );
  });
  it('exige de 3 à 10 compétences uniques', () => {
    expect(profileSchema.safeParse({ ...profile, knowsAbout: ['a', 'b'] }).success).toBe(false);
    expect(
      profileSchema.safeParse({
        ...profile,
        knowsAbout: Array.from({ length: 11 }, (_, i) => `c${i}`),
      }).success,
    ).toBe(false);
    expect(profileSchema.safeParse({ ...profile, knowsAbout: ['a', 'a', 'b'] }).success).toBe(
      false,
    );
  });
  it('exige les liens GitHub et LinkedIn en https', () => {
    expect(profileSchema.safeParse({ ...profile, links: [link] }).success).toBe(false);
    expect(profileSchema.safeParse({ ...profile, links: [linkedin] }).success).toBe(false);
    expect(
      profileSchema.safeParse({
        ...profile,
        links: [link, { ...linkedin, url: 'http://www.linkedin.com/in/exemple/' }],
      }).success,
    ).toBe(false);
  });
});

const offer = {
  headline: 'Je conçois des logiciels sur-mesure.',
  openness: 'Ouvert à une mission.',
  modes: ['À distance', 'Sur site à Bordeaux'],
};

describe('Offer', () => {
  it('accepte une offre valide, avec ou sans validUntil', () => {
    expect(offerSchema.safeParse(offer).success).toBe(true);
    expect(offerSchema.safeParse({ ...offer, validUntil: '2027-03-31' }).success).toBe(true);
  });
  it('limite headline à 120, openness à 80 et modes à 1 à 3', () => {
    expect(offerSchema.safeParse({ ...offer, headline: 'x'.repeat(121) }).success).toBe(false);
    expect(offerSchema.safeParse({ ...offer, openness: 'x'.repeat(121) }).success).toBe(false);
    expect(offerSchema.safeParse({ ...offer, modes: [] }).success).toBe(false);
    expect(offerSchema.safeParse({ ...offer, modes: ['a', 'b', 'c', 'd'] }).success).toBe(false);
  });
  it('refuse le mot freelance dans headline', () => {
    expect(offerSchema.safeParse({ ...offer, headline: 'Développeur freelance' }).success).toBe(
      false,
    );
  });
  it('refuse une date validUntil invalide', () => {
    expect(offerSchema.safeParse({ ...offer, validUntil: '2027-02-30' }).success).toBe(false);
    expect(offerSchema.safeParse({ ...offer, validUntil: 'demain' }).success).toBe(false);
  });
});

const service = (order: number) => ({
  title: `Service ${order}`,
  need: 'Un besoin résolu.',
  deliverables: ['Un livrable'],
  order,
});

describe('Service', () => {
  it('limite les champs', () => {
    expect(serviceSchema.safeParse(service(1)).success).toBe(true);
    expect(serviceSchema.safeParse({ ...service(1), title: 'x'.repeat(51) }).success).toBe(false);
    expect(serviceSchema.safeParse({ ...service(1), need: 'x'.repeat(161) }).success).toBe(false);
    expect(serviceSchema.safeParse({ ...service(1), deliverables: [] }).success).toBe(false);
    expect(
      serviceSchema.safeParse({ ...service(1), deliverables: ['a', 'b', 'c', 'd', 'e'] }).success,
    ).toBe(false);
    expect(serviceSchema.safeParse({ ...service(1), deliverables: ['x'.repeat(61)] }).success).toBe(
      false,
    );
  });
  it('exige de 3 à 4 entrées à ordre unique', () => {
    expect(serviceListSchema.safeParse([service(1), service(2)]).success).toBe(false);
    expect(serviceListSchema.safeParse([service(1), service(2), service(3)]).success).toBe(true);
    expect(
      serviceListSchema.safeParse([service(1), service(2), service(3), service(4), service(5)])
        .success,
    ).toBe(false);
    expect(serviceListSchema.safeParse([service(1), service(2), service(2)]).success).toBe(false);
  });
});

const achievement = (order: number) => ({
  title: `Réalisation ${order}`,
  client: 'Un client',
  location: 'Bordeaux',
  start: '2024-01',
  technologies: ['PHP'],
  need: 'Un besoin.',
  action: 'Une action.',
  result: 'Un résultat.',
  order,
});

describe('Achievement', () => {
  it('limite les champs et accepte une preuve optionnelle en https', () => {
    expect(achievementSchema.safeParse(achievement(1)).success).toBe(true);
    expect(
      achievementSchema.safeParse({
        ...achievement(1),
        proof: { label: 'Code', url: 'https://x.fr' },
      }).success,
    ).toBe(true);
    expect(
      achievementSchema.safeParse({
        ...achievement(1),
        proof: { label: 'Code', url: 'http://x.fr' },
      }).success,
    ).toBe(false);
    expect(achievementSchema.safeParse({ ...achievement(1), title: 'x'.repeat(61) }).success).toBe(
      false,
    );
    expect(achievementSchema.safeParse({ ...achievement(1), need: 'x'.repeat(161) }).success).toBe(
      false,
    );
    expect(
      achievementSchema.safeParse({ ...achievement(1), action: 'x'.repeat(221) }).success,
    ).toBe(false);
    expect(
      achievementSchema.safeParse({ ...achievement(1), result: 'x'.repeat(161) }).success,
    ).toBe(false);
    expect(achievementSchema.safeParse({ ...achievement(1), result: '' }).success).toBe(false);
  });
  it('rend le résultat optionnel et exige client, début et technologies', () => {
    const { result: _result, ...sans } = achievement(1);
    expect(achievementSchema.safeParse(sans).success).toBe(true);
    for (const champ of ['client', 'location', 'start', 'technologies'] as const) {
      expect(achievementSchema.safeParse({ ...achievement(1), [champ]: undefined }).success).toBe(
        false,
      );
    }
    expect(achievementSchema.safeParse({ ...achievement(1), client: 'x'.repeat(61) }).success).toBe(
      false,
    );
    expect(achievementSchema.safeParse({ ...achievement(1), technologies: [] }).success).toBe(
      false,
    );
  });
  it('exige une période cohérente', () => {
    expect(achievementSchema.safeParse({ ...achievement(1), start: '2024-13' }).success).toBe(
      false,
    );
    expect(
      achievementSchema.safeParse({ ...achievement(1), start: '2024-05', end: '2024-04' }).success,
    ).toBe(false);
    expect(
      achievementSchema.safeParse({ ...achievement(1), start: '2024-05', end: '2024-05' }).success,
    ).toBe(true);
  });
  it('exige au moins 3 entrées à ordre unique', () => {
    expect(achievementListSchema.safeParse([achievement(1), achievement(2)]).success).toBe(false);
    expect(
      achievementListSchema.safeParse([achievement(1), achievement(2), achievement(3)]).success,
    ).toBe(true);
    expect(
      achievementListSchema.safeParse([achievement(1), achievement(2), achievement(2)]).success,
    ).toBe(false);
  });
});

const step = (n: number) => ({ title: `Étape ${n}`, text: 'Un texte.' });
const brief = {
  headline: 'Un projet en tête ?',
  pitch: 'Dites-moi ce que vous voulez construire.',
  responseTime: 'Sous 48 heures ouvrées',
  steps: [step(1), step(2), step(3)],
  subject: 'Proposition de mission',
  bodyPrompts: ['Bonjour,', 'Mon projet :', 'Pour quand :'],
};

describe('ContactBrief', () => {
  it('accepte un canevas valide', () => {
    expect(contactBriefSchema.safeParse(brief).success).toBe(true);
  });
  it('exige exactement 3 étapes aux champs limités', () => {
    expect(contactBriefSchema.safeParse({ ...brief, steps: [step(1), step(2)] }).success).toBe(
      false,
    );
    expect(
      contactBriefSchema.safeParse({
        ...brief,
        steps: [step(1), step(2), { ...step(3), title: 'x'.repeat(41) }],
      }).success,
    ).toBe(false);
    expect(
      contactBriefSchema.safeParse({
        ...brief,
        steps: [step(1), step(2), { ...step(3), text: 'x'.repeat(121) }],
      }).success,
    ).toBe(false);
  });
  it('limite headline à 80 et pitch à 200 caractères', () => {
    expect(contactBriefSchema.safeParse({ ...brief, headline: 'x'.repeat(81) }).success).toBe(
      false,
    );
    expect(contactBriefSchema.safeParse({ ...brief, pitch: 'x'.repeat(201) }).success).toBe(false);
  });
  it('limite responseTime, subject et bodyPrompts', () => {
    expect(contactBriefSchema.safeParse({ ...brief, responseTime: 'x'.repeat(61) }).success).toBe(
      false,
    );
    expect(contactBriefSchema.safeParse({ ...brief, subject: 'x'.repeat(81) }).success).toBe(false);
    expect(contactBriefSchema.safeParse({ ...brief, bodyPrompts: ['a', 'b'] }).success).toBe(false);
    expect(
      contactBriefSchema.safeParse({ ...brief, bodyPrompts: Array.from({ length: 7 }, () => 'a') })
        .success,
    ).toBe(false);
    expect(
      contactBriefSchema.safeParse({ ...brief, bodyPrompts: ['a', 'b', 'x'.repeat(81)] }).success,
    ).toBe(false);
  });
});

describe('Project.demoUrl et Declaration.ecoIndexUrl', () => {
  const projet = {
    project: 'p',
    description: 'd',
    contribution: 'c',
    url: 'https://github.com/exemple/p',
    kind: 'personal' as const,
  };
  it('demoUrl est optionnelle et en https', () => {
    expect(openSourceSchema.safeParse(projet).success).toBe(true);
    expect(
      openSourceSchema.safeParse({ ...projet, demoUrl: 'https://demo.exemple.fr' }).success,
    ).toBe(true);
    expect(
      openSourceSchema.safeParse({ ...projet, demoUrl: 'http://demo.exemple.fr' }).success,
    ).toBe(false);
  });
  it('image est optionnelle, sous /images/, avec alt et dimensions', () => {
    const image = { src: '/images/x.webp', alt: 'Une capture', width: 640, height: 400 };
    expect(openSourceSchema.safeParse({ ...projet, image }).success).toBe(true);
    expect(
      openSourceSchema.safeParse({ ...projet, image: { ...image, src: 'https://x.fr/a.webp' } })
        .success,
    ).toBe(false);
    expect(openSourceSchema.safeParse({ ...projet, image: { ...image, alt: '' } }).success).toBe(
      false,
    );
    expect(openSourceSchema.safeParse({ ...projet, image: { ...image, width: 0 } }).success).toBe(
      false,
    );
  });
  it('ecoIndexUrl est optionnelle et en https', () => {
    const base = {
      rgaaStatus: 'partial',
      rgesnStatus: 'partial',
      evaluatedOn: '2026-01-01',
      method: 'm',
    };
    expect(declarationSchema.safeParse(base).success).toBe(true);
    expect(
      declarationSchema.safeParse({ ...base, ecoIndexUrl: 'https://www.ecoindex.fr/x' }).success,
    ).toBe(true);
    expect(
      declarationSchema.safeParse({ ...base, ecoIndexUrl: 'http://www.ecoindex.fr/x' }).success,
    ).toBe(false);
  });
});
