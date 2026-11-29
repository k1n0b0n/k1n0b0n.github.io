import { expect, test } from '@playwright/test';

test.describe('Identité (US1)', () => {
  test('affiche titre, accroche, ouverture et contact sans défilement', async ({ page }) => {
    await page.goto('/');
    const hero = page.locator('[data-testid="hero"]');
    await expect(hero.getByRole('heading', { level: 1 })).toBeInViewport({ ratio: 1 });
    await expect(hero.locator('[data-testid="hero-tagline"]')).toBeInViewport({ ratio: 1 });
    await expect(hero.locator('[data-testid="hero-openness"]')).toBeInViewport({ ratio: 1 });
    await expect(hero.locator('a[href^="mailto:"]')).toBeInViewport({ ratio: 1 });
  });

  test('le titre tient sur une seule ligne', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 800 });
    await page.goto('/');
    const lignes = await page.locator('#hero-titre').evaluate((node) => {
      const hauteur = node.getBoundingClientRect().height;
      return Math.round(hauteur / parseFloat(getComputedStyle(node).lineHeight));
    });
    expect(lignes).toBe(1);
  });

  test('n’emploie pas le mot « freelance » dans le texte visible', async ({ page }) => {
    await page.goto('/');
    expect(await page.locator('body').innerText()).not.toMatch(/freelance/i);
  });

  test('présente de 3 à 4 services avec besoin et livrables', async ({ page }) => {
    await page.goto('/');
    const services = page.locator('#services [data-testid="service"]');
    const count = await services.count();
    expect(count).toBeGreaterThanOrEqual(3);
    expect(count).toBeLessThanOrEqual(4);
    for (const service of await services.all()) {
      await expect(service.locator('h3')).not.toBeEmpty();
      await expect(service.locator('p')).toHaveCount(1);
      expect(await service.locator('li').count()).toBeGreaterThanOrEqual(1);
    }
  });

  test('le motif décoratif est ignoré des technologies d’assistance', async ({ page }) => {
    await page.goto('/');
    const motifs = page.locator('[data-motif]');
    expect(await motifs.count()).toBeGreaterThanOrEqual(1);
    for (const motif of await motifs.all()) {
      await expect(motif).toHaveAttribute('aria-hidden', 'true');
    }
    await expect(page.locator('[data-testid="hero"] [data-motif]')).toBeVisible();
  });

  test('ne déborde pas horizontalement à 320 px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('/');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('est rédigée en français', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  });
});
