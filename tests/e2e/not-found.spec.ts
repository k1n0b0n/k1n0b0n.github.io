import { expect, test } from '@playwright/test';

test.describe('Page d’erreur (US4)', () => {
  test('une adresse inconnue affiche la page d’erreur avec un retour à l’accueil', async ({
    page,
  }) => {
    const response = await page.goto('/cette-page-n-existe-pas/');
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('introuvable');
    const link = page.getByRole('link', { name: /accueil/i });
    await expect(link).toBeVisible();
    await link.click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Maxime S.' })).toBeVisible();
  });
});
