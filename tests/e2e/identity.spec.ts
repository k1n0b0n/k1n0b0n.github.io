import { expect, test } from '@playwright/test';

test.describe('Identité (US1)', () => {
  test('affiche titre, accroche, trois messages clés et contact sans défilement', async ({
    page,
  }) => {
    await page.goto('/');
    const hero = page.locator('[data-testid="hero"]');
    await expect(hero.getByRole('heading', { level: 1, name: 'Maxime S.' })).toBeVisible();

    const tagline = hero.locator('[data-testid="hero-tagline"]');
    await expect(tagline).toBeInViewport({ ratio: 1 });
    await expect(hero.locator('[data-testid="hero-title"]')).toBeVisible();
    await expect(page.locator('[data-motif]')).toBeInViewport({ ratio: 1 });
    await expect(hero.getByRole('heading', { level: 1 })).toBeInViewport({ ratio: 1 });

    const highlights = hero.locator('[data-testid="highlight"]');
    await expect(highlights).toHaveCount(3);
    for (const highlight of await highlights.all()) {
      await expect(highlight).toBeInViewport({ ratio: 1 });
    }
    const contact = hero.getByRole('link', { name: 'Proposer une mission' });
    await expect(contact).toBeInViewport({ ratio: 1 });
  });

  test('énonce l’offre, l’ouverture, les modes et l’identité sans défilement', async ({ page }) => {
    await page.goto('/');
    const hero = page.locator('[data-testid="hero"]');
    await expect(hero.locator('[data-testid="hero-tagline"]')).toContainText('sur-mesure');
    await expect(hero.locator('[data-testid="hero-tagline"]')).toContainText('Bordeaux');
    await expect(hero.locator('[data-testid="hero-openness"]')).toBeInViewport({ ratio: 1 });
    await expect(hero.locator('[data-testid="hero-modes"]')).toContainText('À distance');
    await expect(hero.locator('[data-testid="hero-identity"]')).toContainText('Maxime S.');
  });

  test('n’emploie ni « freelance » ni « CDI » dans le texte visible', async ({ page }) => {
    await page.goto('/');
    const text = await page.locator('body').innerText();
    expect(text).not.toMatch(/freelance/i);
    expect(text).not.toMatch(/\bCDI\b/);
  });

  test('présente de 3 à 4 services avec besoin et livrables', async ({ page }) => {
    await page.goto('/');
    const services = page.locator('#services [data-testid="service"]');
    const count = await services.count();
    expect(count).toBeGreaterThanOrEqual(3);
    expect(count).toBeLessThanOrEqual(4);
    for (const service of await services.all()) {
      await expect(service.locator('h3')).not.toBeEmpty();
      await expect(service.locator('p')).toHaveCount(2);
    }
  });

  test('affiche la localisation avec la mention full remote, discrètement', async ({ page }) => {
    await page.goto('/');
    const location = page.locator('[data-testid="hero-location"]');
    await expect(location).toContainText('Bordeaux');
    await expect(location).toContainText(/full remote/i);
    const sizes = await page.evaluate(() => {
      const size = (selector: string) =>
        parseFloat(getComputedStyle(document.querySelector(selector) as Element).fontSize);
      return {
        location: size('[data-testid="hero-location"]'),
        tagline: size('[data-testid="hero-tagline"]'),
      };
    });
    expect(sizes.location).toBeLessThan(sizes.tagline);
  });

  test('le motif décoratif est ignoré des technologies d’assistance', async ({ page }) => {
    await page.goto('/');
    const motif = page.locator('[data-motif]');
    await expect(motif).toHaveCount(1);
    await expect(motif).toHaveAttribute('aria-hidden', 'true');
    await expect(motif).toBeVisible();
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
