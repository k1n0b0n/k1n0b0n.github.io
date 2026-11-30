import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const IDS = ['c2', 'c3', 'c4', 'h1', 'h2', 'h3', 'h4', 't2', 't4', 't6'];
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

type Fenetre = { __cls?: number };

/** Impose la forme tirée : Math.random renvoie le milieu de la case de la forme voulue. */
async function imposer(page: Page, id: string) {
  const index = IDS.indexOf(id);
  await page.addInitScript(
    ([i, n]) => {
      Math.random = () => ((i ?? 0) + 0.5) / (n ?? 1);
      new PerformanceObserver((liste) => {
        for (const entree of liste.getEntries() as unknown as {
          value: number;
          hadRecentInput: boolean;
        }[]) {
          if (!entree.hadRecentInput) {
            (window as unknown as Fenetre).__cls =
              ((window as unknown as Fenetre).__cls ?? 0) + entree.value;
          }
        }
      }).observe({ type: 'layout-shift', buffered: true });
    },
    [index, IDS.length] as const,
  );
}

/** Attend la forme voulue puis termine les animations d'arrivée : l'état final est stable. */
async function attendreLaForme(page: Page, id: string) {
  await expect(page.locator('.motif .fig')).toHaveAttribute('data-key', id);
  await expect(page.locator('.motif')).not.toHaveAttribute('data-etat', 'attente');
  await page.evaluate(() =>
    document.getAnimations().forEach((animation) => {
      try {
        animation.finish();
      } catch {
        /* animation infinie ou déjà terminée */
      }
    }),
  );
}

test.describe('Pavage de l’accueil : les dix formes (US1)', () => {
  for (const id of IDS) {
    for (const scheme of ['light', 'dark'] as const) {
      test(`forme ${id} en thème ${scheme} : accessible, sans débordement, sans décalage`, async ({
        page,
      }) => {
        await page.emulateMedia({ colorScheme: scheme });
        await imposer(page, id);
        await page.goto('/');
        await attendreLaForme(page, id);

        const pieces = await page.locator('.motif .t').count();
        expect(pieces).toBeGreaterThanOrEqual(76);
        await expect(page.locator('.motif')).toHaveAttribute('aria-hidden', 'true');

        const resultat = await new AxeBuilder({ page }).withTags(TAGS).analyze();
        expect(resultat.violations.map((violation) => violation.id)).toEqual([]);

        for (const largeur of [320, 1920]) {
          await page.setViewportSize({ width: largeur, height: 900 });
          const debordement = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
          );
          expect(debordement, `à ${largeur} px`).toBeLessThanOrEqual(0);
        }
        expect(await page.evaluate(() => (window as unknown as Fenetre).__cls ?? 0)).toBe(0);
      });
    }
  }

  test('la forme tirée ne déplace rien autour du pavage', async ({ browser }) => {
    const boites: string[] = [];
    for (const id of IDS) {
      const contexte = await browser.newContext();
      const page = await contexte.newPage();
      await imposer(page, id);
      await page.goto('/');
      await attendreLaForme(page, id);
      const mesures = await page.evaluate(() => {
        const rect = (selecteur: string) => {
          const boite = document.querySelector(selecteur)?.getBoundingClientRect();
          return boite
            ? [boite.x, boite.y, boite.width, boite.height].map((v) => Math.round(v))
            : null;
        };
        return {
          titre: rect('[data-testid="hero"] h1'),
          accroche: rect('[data-testid="hero-tagline"]'),
          motif: rect('.motif'),
          hauteurPage: document.documentElement.scrollHeight,
        };
      });
      boites.push(JSON.stringify(mesures));
      await contexte.close();
    }
    expect(new Set(boites).size).toBe(1);
  });

  test('chaque pièce garde ses proportions, aussi dans la bande recadrée sur mobile', async ({
    page,
  }) => {
    await imposer(page, 'h2');
    await page.goto('/');
    await attendreLaForme(page, 'h2');
    const mesure = await page.evaluate(() => {
      const figure = document.querySelector('.motif .fig')?.getBoundingClientRect();
      const motif = document.querySelector('.motif')?.getBoundingClientRect();
      const pieces = [...document.querySelectorAll('.motif .t')].slice(0, 40).map((piece) => {
        const boite = piece.getBoundingClientRect();
        return boite.width / boite.height;
      });
      return {
        figure: figure ? figure.width / figure.height : 0,
        motif: motif?.height ?? 0,
        hauteurFigure: figure?.height ?? 0,
        pieces,
      };
    });
    expect(mesure.figure).toBeGreaterThan(1.45);
    expect(mesure.figure).toBeLessThan(1.55);
    for (const rapport of mesure.pieces) {
      expect(rapport).toBeGreaterThan(0.97);
      expect(rapport).toBeLessThan(1.03);
    }
    expect(mesure.motif).toBeLessThanOrEqual(mesure.hauteurFigure + 1);
  });

  test('sans JavaScript, la forme par défaut (hexagone 2 sections) s’affiche complète', async ({
    browser,
  }) => {
    const contexte = await browser.newContext({ javaScriptEnabled: false });
    const page = await contexte.newPage();
    await page.goto('http://127.0.0.1:4323/');
    await expect(page.locator('.motif .fig')).toHaveAttribute('data-key', 'h2');
    expect(await page.locator('.motif .t').count()).toBeGreaterThanOrEqual(76);
    await expect(page.locator('.motif')).not.toHaveAttribute('data-etat', /.+/);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await contexte.close();
  });

  test('en contraste forcé, le pavage est masqué et le contenu reste lisible', async ({ page }) => {
    await page.emulateMedia({ forcedColors: 'active' });
    await page.goto('/');
    await expect(page.locator('.motif')).toBeHidden();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('header a[href^="mailto:"]')).toBeVisible();
  });

  test('si la variante tirée ne charge pas, la forme par défaut s’affiche sans erreur ni décalage', async ({
    page,
  }) => {
    await page.route('**/motif/*.html', (route) => route.abort());
    await imposer(page, 'c2');
    await page.goto('/');
    await expect(page.locator('.motif')).not.toHaveAttribute('data-etat', 'attente');
    await expect(page.locator('.motif .fig')).toHaveAttribute('data-key', 'h2');
    expect(await page.locator('.motif .t').count()).toBeGreaterThanOrEqual(76);
    expect(await page.evaluate(() => (window as unknown as Fenetre).__cls ?? 0)).toBe(0);
  });

  test('si la variante répond trop tard, la forme par défaut s’affiche après 1 seconde', async ({
    page,
  }) => {
    await page.route('**/motif/*.html', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 3000));
      await route.continue().catch(() => undefined);
    });
    await imposer(page, 'c2');
    await page.goto('/');
    await expect(page.locator('.motif')).toHaveAttribute('data-etat', 'attente');
    await expect(page.locator('.motif')).not.toHaveAttribute('data-etat', 'attente', {
      timeout: 2500,
    });
    await expect(page.locator('.motif .fig')).toHaveAttribute('data-key', 'h2');
  });
});
