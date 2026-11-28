import { expect, test } from '@playwright/test';

test.describe('Identité (US1)', () => {
  test('affiche pseudonyme, titre, localisation et accroche sans défilement', async ({ page }) => {
    await page.goto('/');
    const hero = page.locator('[data-testid="hero"]');
    await expect(hero.getByRole('heading', { level: 1, name: 'K1n0b0n' })).toBeVisible();
    const viewport = page.viewportSize();
    expect(viewport).not.toBeNull();

    for (const testid of ['hero-title', 'hero-location', 'hero-tagline']) {
      const element = hero.locator(`[data-testid="${testid}"]`);
      await expect(element).toBeVisible();
      await expect(element).toBeInViewport({ ratio: 1 });
    }
    await expect(hero.getByRole('heading', { level: 1 })).toBeInViewport({ ratio: 1 });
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
