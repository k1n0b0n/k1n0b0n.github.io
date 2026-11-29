import { expect, test } from '@playwright/test';

const EMAIL = 'test@example.invalid';

test.describe('Contact (US2)', () => {
  test('propose un bouton de contact dans l’en-tête, l’accueil et l’appel à l’action', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.locator(`header a[href^="mailto:${EMAIL}"]`)).toBeVisible();
    await expect(page.locator(`[data-testid="hero"] a[href^="mailto:${EMAIL}"]`)).toBeVisible();
    const closing = page.locator(`[data-testid="contact-section"] a[href^="mailto:${EMAIL}"]`);
    await closing.scrollIntoViewIfNeeded();
    await expect(closing).toBeInViewport();
    expect(await page.locator(`a[href^="mailto:${EMAIL}"]`).count()).toBeGreaterThanOrEqual(3);
  });

  test('la section d’appel à l’action met le bouton en avant avec délai et étapes', async ({
    page,
  }) => {
    await page.goto('/');
    const section = page.locator('[data-testid="contact-section"]');
    await expect(section.getByRole('heading', { level: 2 })).toBeVisible();
    await expect(section.locator('[data-testid="response-time"]')).not.toBeEmpty();
    await expect(section.locator('[data-testid="contact-step"]')).toHaveCount(3);
    const bouton = section.locator('a[href^="mailto:"]');
    const hauteur = await bouton.evaluate((node) => node.getBoundingClientRect().height);
    expect(hauteur).toBeGreaterThanOrEqual(48);
    expect(await section.evaluate((n) => getComputedStyle(n).backgroundColor)).not.toBe(
      await page.evaluate(() => getComputedStyle(document.body).backgroundColor),
    );
  });

  test('propose les contacts sobres : e-mail en clair, LinkedIn et GitHub', async ({ page }) => {
    await page.goto('/');
    const section = page.locator('[data-testid="contacts"]');
    await expect(section.getByRole('heading', { level: 2 })).toHaveText('Contacts');
    await expect(section).toContainText(EMAIL);
    await expect(section.getByRole('link', { name: 'Profil LinkedIn' })).toHaveAttribute(
      'href',
      'https://www.linkedin.com/in/maximesn/',
    );
    await expect(section.getByRole('link', { name: 'GitHub' })).toHaveAttribute(
      'href',
      'https://github.com/k1n0b0n',
    );
    expect(await section.locator('svg[aria-hidden="true"]').count()).toBe(2);
  });

  test('le pied de page offre GitHub et LinkedIn en icônes nommées', async ({ page }) => {
    await page.goto('/');
    const pied = page.locator('footer');
    for (const nom of ['GitHub', 'Profil LinkedIn']) {
      const lien = pied.getByRole('link', { name: nom });
      await expect(lien).toBeVisible();
      await expect(lien.locator('svg')).toHaveAttribute('aria-hidden', 'true');
      const boite = await lien.boundingBox();
      expect(boite?.width ?? 0).toBeGreaterThanOrEqual(44);
      expect(boite?.height ?? 0).toBeGreaterThanOrEqual(44);
    }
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
      await expect(page.locator('[data-testid="contacts"]')).toContainText(EMAIL);
    });
  });
});
