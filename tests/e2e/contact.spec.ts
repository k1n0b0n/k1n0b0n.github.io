import { expect, test } from '@playwright/test';

const EMAIL = 'test@example.invalid';

test.describe('Contact (US2)', () => {
  test('propose un bouton de contact dans l’en-tête, l’accueil et la clôture', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator(`header a[href^="mailto:${EMAIL}"]`)).toBeVisible();
    await expect(page.locator(`[data-testid="hero"] a[href^="mailto:${EMAIL}"]`)).toBeVisible();
    const closing = page.locator(`[data-testid="contact-section"] a[href^="mailto:${EMAIL}"]`);
    await closing.scrollIntoViewIfNeeded();
    await expect(closing).toBeInViewport();
    expect(await page.locator(`a[href^="mailto:${EMAIL}"]`).count()).toBeGreaterThanOrEqual(3);
  });

  test('affiche l’adresse en clair', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[data-testid="contact-section"]')).toContainText(EMAIL);
  });

  test('le lien ouvre un message adressé à l’adresse, avec un sujet', async ({ page }) => {
    await page.goto('/');
    const hrefs = await page
      .locator('a[href^="mailto:"]')
      .evaluateAll((links) => links.map((link) => link.getAttribute('href')));
    expect(new Set(hrefs.map((href) => href?.split('?')[0])).size).toBe(1);
    expect(hrefs[0]).toMatch(new RegExp(`^mailto:${EMAIL}\\?subject=`));
  });

  test.describe('sans JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('le contact reste disponible', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator(`a[href^="mailto:${EMAIL}"]`).first()).toBeVisible();
      await expect(page.locator('[data-testid="contact-section"]')).toContainText(EMAIL);
    });
  });
});
