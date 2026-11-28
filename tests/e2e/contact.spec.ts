import { expect, test } from '@playwright/test';

const EMAIL = 'test@example.invalid';

test.describe('Contact (US2)', () => {
  test('propose un bouton de contact en haut et en bas de page', async ({ page }) => {
    await page.goto('/');
    const buttons = page.locator(`a[href^="mailto:${EMAIL}"]`);
    await expect(buttons.first()).toBeVisible();
    await expect(buttons.first()).toBeInViewport();
    expect(await buttons.count()).toBeGreaterThanOrEqual(2);

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(buttons.last()).toBeInViewport();
  });

  test('affiche l’adresse en clair', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[data-testid="contact-section"]')).toContainText(EMAIL);
  });

  test('le lien ouvre un message adressé à l’adresse, avec un sujet', async ({ page }) => {
    await page.goto('/');
    const href = await page.locator(`a[href^="mailto:"]`).first().getAttribute('href');
    expect(href).toMatch(new RegExp(`^mailto:${EMAIL}\\?subject=`));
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
