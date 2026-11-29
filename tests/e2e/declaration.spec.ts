import { expect, test } from '@playwright/test';

test.describe('Déclaration d’accessibilité et de sobriété (US4)', () => {
  test('indique états RGAA et RGESN, date, méthode, limites et contact', async ({ page }) => {
    await page.goto('/');
    const section = page.locator('#declaration');
    await expect(section).toBeVisible();
    await expect(section).toContainText('RGAA');
    await expect(section).toContainText('RGESN');
    await expect(section).toContainText(/conforme/i);
    await expect(section.locator('time')).toHaveAttribute('datetime', /^\d{4}-\d{2}-\d{2}$/);
    await expect(section.locator('[data-testid="declaration-method"]')).not.toBeEmpty();
    expect(await section.locator('[data-testid="declaration-limit"]').count()).toBeGreaterThan(0);
  });

  test('cite la mesure EcoIndex avec un lien https vérifiable', async ({ page }) => {
    await page.goto('/');
    const lien = page
      .locator('#declaration')
      .getByRole('link', { name: 'voir la mesure EcoIndex' });
    await expect(lien).toHaveAttribute('href', /^https:\/\/www\.ecoindex\.fr\//);
  });

  // Débloqué par T039 (revue manuelle de la spec 002, T044) : à activer une fois les états réels saisis.
  test.fixme('ne contient aucune formule provisoire', async ({ page }) => {
    await page.goto('/');
    const texte = await page.locator('#declaration').innerText();
    expect(texte).not.toMatch(/en cours|à effectuer/i);
  });

  test('permet de signaler un défaut et donne les voies de recours', async ({ page }) => {
    await page.goto('/');
    const section = page.locator('#declaration');
    await expect(section.locator('a[href^="mailto:test@example.invalid"]')).toBeVisible();
    const recours = section.getByRole('link', { name: /Défenseur des droits/ });
    await expect(recours).toHaveAttribute('href', /^https:\/\//);
  });
});
