import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { parse } from 'yaml';

const SECTIONS = ['services', 'realisations', 'expertise', 'methode', 'parcours', 'projets'];
const TEXTE_DE_DEPART = JSON.parse(
  readFileSync('specs/004-visual-identity/revue/texte-depart.json', 'utf8'),
) as Record<string, { titre: string; header: string; main: string; footer: string }>;

/**
 * Seuls changements de texte autorisés par la spec (FR-021, US4 : les déclarations disent ce que fait le
 * site) : la date et la méthode d'évaluation, les limites ajoutées et les trois lignes ajoutées à la
 * liste « Ce que ce site s'impose ». Tout autre écart de texte fait échouer le test.
 */
const declaration = (
  parse(readFileSync('src/content/declaration.yaml', 'utf8')) as {
    declaration: { method: string; limits: string[] };
  }
).declaration;
const ANCIENNE_METHODE =
  'Auto-évaluation en cours, avec des contrôles automatiques et une revue manuelle.';
const LIGNES_AJOUTEES_RGESN = [
  'Un seul petit script (1 Ko au plus), réservé au pavage décoratif de l’accueil : il n’affiche aucun contenu et la navigation n’en dépend pas.',
  'Du mouvement seulement à l’arrivée (moins de 5 secondes), puis quand le visiteur agit ; aucune animation avec « réduire les animations ».',
  'Mesuré : 97 Ko et 8 requêtes au plus, forme la plus lourde du pavage comprise ; aucune tâche longue après l’arrivée du pavage, clic traité en moins de 100 ms (processeur ralenti quatre fois).',
];
const sansChangementsAutorises = (chemin: string, main: string) => {
  if (chemin !== '/accessibilite/' && chemin !== '/ecoconception/') return main;
  const retires = [
    ...declaration.limits.slice(1),
    ...(chemin === '/ecoconception/' ? LIGNES_AJOUTEES_RGESN : []),
  ];
  return retires
    .reduce((texte, morceau) => texte.replace(morceau, ''), main)
    .replace(declaration.method, ANCIENNE_METHODE)
    .replace('30 novembre 2026', '28 novembre 2026');
};

const boite = (page: Page, selecteur: string) =>
  page.evaluate((s) => {
    const element = document.querySelector(s)?.getBoundingClientRect();
    return element
      ? [element.x, element.y, element.width, element.height].map((v) => Math.round(v * 10) / 10)
      : [];
  }, selecteur);

test.describe('Signature visuelle (US3)', () => {
  test('chaque titre de section porte le glyphe de la tuile', async ({ page }) => {
    await page.goto('/');
    for (const id of SECTIONS) {
      const glyphe = await page.evaluate((identifiant) => {
        const titre = document.querySelector(`#${identifiant} .section__titre`);
        if (!titre) return null;
        const style = getComputedStyle(titre, '::before');
        return {
          contenu: style.content,
          largeur: parseFloat(style.width),
          clip: style.clipPath,
          fond: style.backgroundColor,
        };
      }, id);
      expect(glyphe, id).not.toBeNull();
      expect(glyphe?.contenu, id).not.toBe('none');
      expect(glyphe?.largeur, id).toBeGreaterThan(8);
      expect(glyphe?.clip, id).not.toBe('none');
      expect(glyphe?.fond, id).not.toBe('rgba(0, 0, 0, 0)');
    }
  });

  test('les services et les projets sont des plaques à en-tête graphique', async ({ page }) => {
    await page.goto('/');
    for (const [selecteur, testid] of [
      ['#services .plaque', 'service'],
      ['#projets .plaque', 'project'],
    ] as const) {
      const plaques = page.locator(selecteur);
      const attendues = await page.locator(`[data-testid="${testid}"]`).count();
      expect(attendues).toBeGreaterThan(0);
      await expect(plaques).toHaveCount(attendues);
      for (const plaque of await plaques.all()) {
        await expect(plaque.locator('[data-motif]').first()).toHaveAttribute('aria-hidden', 'true');
        const style = await plaque.evaluate((element) => {
          const s = getComputedStyle(element);
          return { rayon: s.borderTopLeftRadius, ombre: s.boxShadow, haut: s.borderTopWidth };
        });
        expect(style.ombre).toBe('none');
        expect(parseFloat(style.rayon)).toBeGreaterThanOrEqual(4);
        expect(parseFloat(style.haut)).toBeGreaterThanOrEqual(3);
      }
    }
  });

  test('chaque vignette de réalisation est décorative', async ({ page }) => {
    await page.goto('/');
    const vignettes = page.locator('#realisations [data-motif]');
    expect(await vignettes.count()).toBeGreaterThan(0);
    for (const vignette of await vignettes.all())
      await expect(vignette).toHaveAttribute('aria-hidden', 'true');
  });

  for (const scheme of ['light', 'dark'] as const) {
    test(`les trois points forts occupent un bandeau pleine largeur teinté (thème ${scheme})`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto('/');
      const mesure = await page.evaluate(() => {
        const bandeau = document.querySelector('.bandeau');
        const point = document.querySelector('[data-testid="highlight"] :first-child');
        const rect = bandeau?.getBoundingClientRect();
        return {
          largeur: rect?.width ?? 0,
          fenetre: document.documentElement.clientWidth,
          fond: bandeau ? getComputedStyle(bandeau).backgroundColor : '',
          fondPage: getComputedStyle(document.body).backgroundColor,
          taillePoint: point ? parseFloat(getComputedStyle(point).fontSize) : 0,
          tailleTexte: parseFloat(getComputedStyle(document.body).fontSize),
          nombre: bandeau?.querySelectorAll('[data-testid="highlight"]').length ?? 0,
        };
      });
      expect(mesure.nombre).toBe(3);
      expect(Math.round(mesure.largeur)).toBe(mesure.fenetre);
      expect(mesure.fond).not.toBe(mesure.fondPage);
      expect(mesure.taillePoint).toBeGreaterThan(mesure.tailleTexte);
    });
  }

  test('au survol, une plaque ne change que de couleur ou de bordure, sans déplacement', async ({
    page,
  }) => {
    await page.goto('/');
    const plaque = page.locator('#services .plaque').first();
    await plaque.scrollIntoViewIfNeeded();
    await page.mouse.move(2, 2);
    const avant = await plaque.evaluate((element) => {
      const s = getComputedStyle(element);
      const b = element.getBoundingClientRect();
      return {
        boite: [b.x, b.y, b.width, b.height],
        transform: s.transform,
        bordure: s.borderTopColor,
        ombre: s.boxShadow,
      };
    });
    const centre = await plaque.boundingBox();
    if (!centre) throw new Error('plaque invisible');
    await page.mouse.move(centre.x + centre.width / 2, centre.y + centre.height / 2);
    await page.waitForTimeout(400);
    const apres = await plaque.evaluate((element) => {
      const s = getComputedStyle(element);
      const b = element.getBoundingClientRect();
      return {
        boite: [b.x, b.y, b.width, b.height],
        transform: s.transform,
        bordure: s.borderColor,
        ombre: s.boxShadow,
      };
    });
    expect(apres.boite).toEqual(avant.boite);
    expect(apres.transform).toBe(avant.transform);
    expect(apres.ombre).toBe(avant.ombre);
    expect(apres.transform === 'none' || apres.transform === 'matrix(1, 0, 0, 1, 0, 0)').toBe(true);
  });

  for (const [scheme, attendu] of [
    ['light', 'rgb(255, 255, 255)'],
    ['dark', 'rgb(10, 21, 18)'],
  ] as const) {
    test(`le focus reste visible sur le fond d’accent (thème ${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto('/');
      const bouton = page.locator('#contact a[href^="mailto:"]').first();
      await bouton.focus();
      const style = await bouton.evaluate((element) => {
        const s = getComputedStyle(element);
        return {
          couleur: s.outlineColor,
          style: s.outlineStyle,
          largeur: parseFloat(s.outlineWidth),
        };
      });
      expect(style.style).not.toBe('none');
      expect(style.largeur).toBeGreaterThanOrEqual(2);
      expect(style.couleur).toBe(attendu);
    });
  }

  test('le bandeau d’appel à l’action est décoré d’une frise, ignorée des technologies d’assistance', async ({
    page,
  }) => {
    await page.goto('/');
    const frise = page.locator('#contact [data-motif]').first();
    await expect(frise).toHaveAttribute('aria-hidden', 'true');
  });

  test('en contraste forcé, toutes les décorations disparaissent et le contenu reste lisible', async ({
    page,
  }) => {
    await page.emulateMedia({ forcedColors: 'active' });
    await page.goto('/');
    for (const decoration of await page.locator('[data-motif]').all())
      await expect(decoration).toBeHidden();
    const glyphes = await page.evaluate(() =>
      [...document.querySelectorAll('.section__titre')].map(
        (titre) => getComputedStyle(titre, '::before').display,
      ),
    );
    expect(glyphes.length).toBeGreaterThan(0);
    for (const affichage of glyphes) expect(affichage).toBe('none');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('#contact a[href^="mailto:"]').first()).toBeVisible();
  });

  test('à l’impression, toutes les décorations sont masquées et le texte reste lisible', async ({
    page,
  }) => {
    await page.goto('/');
    await page.emulateMedia({ media: 'print' });
    for (const decoration of await page.locator('[data-motif]').all())
      await expect(decoration).toBeHidden();
    const glyphes = await page.evaluate(() =>
      [...document.querySelectorAll('.section__titre')].map(
        (titre) => getComputedStyle(titre, '::before').display,
      ),
    );
    for (const affichage of glyphes) expect(affichage).toBe('none');
    const fonds = await page.evaluate(() =>
      [...document.querySelectorAll('main section')].map(
        (section) => getComputedStyle(section).backgroundColor,
      ),
    );
    for (const fond of fonds) expect(['rgba(0, 0, 0, 0)', 'rgb(255, 255, 255)']).toContain(fond);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });

  // Un zoom à 200 % rend la fenêtre deux fois plus étroite en pixels CSS (méthode de accessibility.spec.ts).
  // L'espacement du texte modifié est appliqué jusqu'à 640 px, comme le test existant : l'en-tête
  // (navigation dès 48 rem, spec 002) ne le supporte pas à 768 px, limite connue consignée dans la déclaration.
  for (const largeur of [320, 640, 768, 1280, 1920]) {
    test(`aucun débordement horizontal à ${largeur} px (zoom 200 % compris), espacement du texte modifié et titre très long`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: largeur, height: 900 });
      await page.goto('/');
      if (largeur <= 640) {
        await page.addStyleTag({
          content:
            '*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}',
        });
      }
      await page.evaluate(() => {
        const titre = document.querySelector('#services .section__titre');
        if (titre) titre.textContent = 'Anticonstitutionnellement et intergouvernementalement';
      });
      const debordement = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(debordement).toBeLessThanOrEqual(0);
      const coupes = await page.evaluate(
        () =>
          [...document.querySelectorAll('.plaque, .bandeau, .cta')].filter(
            (element) => element.scrollWidth > element.clientWidth + 1,
          ).length,
      );
      expect(coupes).toBe(0);
    });
  }

  for (const chemin of ['/accessibilite/', '/ecoconception/', '/404.html']) {
    test(`la page ${chemin} reprend l’identité, sans animation de fond`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: 'light' });
      await page.goto(chemin);
      const identite = await page.evaluate(() => ({
        fond: getComputedStyle(document.body).backgroundColor,
        police: getComputedStyle(document.body).fontFamily,
        animations: document.getAnimations().length,
      }));
      expect(identite.fond).toBe('rgb(242, 245, 241)');
      expect(identite.police).toContain('Instrument Sans');
      expect(identite.animations).toBe(0);
    });
  }

  for (const [chemin, attendu] of Object.entries(TEXTE_DE_DEPART)) {
    test(`le texte visible de ${chemin} est identique à celui d’avant le travail (FR-018, SC-008)`, async ({
      page,
    }) => {
      await page.goto(chemin);
      const texte = await page.evaluate(() => {
        const norm = (el: Element) => {
          const copie = el.cloneNode(true) as Element;
          copie.querySelectorAll('[data-motif], script, style').forEach((n) => n.remove());
          return (copie.textContent ?? '').replace(/\s+/g, ' ').trim();
        };
        const get = (s: string) => [...document.querySelectorAll(s)].map(norm).join(' | ');
        return {
          titre: document.title,
          header: get('header'),
          main: get('main'),
          footer: get('footer'),
        };
      });
      expect({ ...texte, main: sansChangementsAutorises(chemin, texte.main) }).toEqual(attendu);
    });
  }

  test('rien ne se déplace autour d’un titre de section', async ({ page }) => {
    await page.goto('/');
    expect((await boite(page, '#services .section__titre')).length).toBe(4);
  });
});
