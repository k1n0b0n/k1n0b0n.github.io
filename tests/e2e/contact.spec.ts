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

  test('nomme l’action : « Proposer une mission » (accueil, clôture) et « Me contacter » (en-tête)', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.locator('header').getByRole('link', { name: 'Me contacter' })).toBeVisible();
    await expect(
      page.locator('[data-testid="hero"]').getByRole('link', { name: 'Proposer une mission' }),
    ).toBeVisible();
    await expect(
      page
        .locator('[data-testid="contact-section"]')
        .getByRole('link', { name: 'Proposer une mission' }),
    ).toBeVisible();
  });

  test('indique le délai, trois étapes et le profil LinkedIn', async ({ page }) => {
    await page.goto('/');
    const section = page.locator('[data-testid="contact-section"]');
    await expect(section.locator('[data-testid="response-time"]')).toContainText(
      'Sous 48 heures ouvrées',
    );
    await expect(section.locator('[data-testid="contact-step"]')).toHaveCount(3);
    const linkedin = section.getByRole('link', { name: 'Profil LinkedIn' });
    await expect(linkedin).toHaveAttribute('href', /^https:\/\/www\.linkedin\.com\//);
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
    expect(hrefs[0]).toMatch(
      new RegExp(`^mailto:${EMAIL}\\?subject=Proposition%20de%20mission&body=Bonjour%2C`),
    );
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
