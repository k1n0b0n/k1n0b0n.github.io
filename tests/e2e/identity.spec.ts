import { expect, test } from '@playwright/test';

test.describe('Identité (US1)', () => {
  test('affiche titre, accroche, trois messages clés et contact sans défilement', async ({
    page,
  }) => {
    await page.goto('/');
    const hero = page.locator('[data-testid="hero"]');
    await expect(hero.getByRole('heading', { level: 1, name: 'K1n0b0n' })).toBeVisible();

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
    const contact = hero.getByRole('link', { name: 'Me contacter par e-mail' });
    await expect(contact).toBeInViewport({ ratio: 1 });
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
