import { expect, test } from '@playwright/test';

test.describe('Déclarations d’accessibilité et d’écoconception (pages séparées)', () => {
  test('le pied de page mène aux deux déclarations', async ({ page }) => {
    await page.goto('/');
    const pied = page.locator('footer');
    await expect(pied.getByRole('link', { name: 'Accessibilité' })).toHaveAttribute(
      'href',
      '/accessibilite/',
    );
    await expect(pied.getByRole('link', { name: 'Écoconception' })).toHaveAttribute(
      'href',
      '/ecoconception/',
    );
    await expect(page.locator('#declaration')).toHaveCount(0);
  });

  test('la déclaration d’accessibilité indique état, date, méthode, limites et recours', async ({
    page,
  }) => {
    await page.goto('/accessibilite/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Déclaration d’accessibilité');
    const doc = page.locator('[data-testid="declaration"]');
    await expect(doc).toContainText('RGAA');
    await expect(doc.locator('[data-testid="declaration-state"]')).toContainText(/conforme/i);
    await expect(doc.locator('time')).toHaveAttribute('datetime', /^\d{4}-\d{2}-\d{2}$/);
    await expect(doc.locator('[data-testid="declaration-method"]')).not.toBeEmpty();
    expect(await doc.locator('[data-testid="declaration-limit"]').count()).toBeGreaterThan(0);
    await expect(doc.locator('a[href^="mailto:test@example.invalid"]')).toBeVisible();
    await expect(doc.getByRole('link', { name: /Défenseur des droits/ })).toHaveAttribute(
      'href',
      /^https:\/\/formulaire\.defenseurdesdroits\.fr/,
    );
  });

  test('la déclaration d’écoconception cite le RGESN, le budget et la mesure EcoIndex', async ({
    page,
  }) => {
    await page.goto('/ecoconception/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Déclaration d’écoconception');
    const doc = page.locator('[data-testid="declaration"]');
    await expect(doc).toContainText('RGESN');
    await expect(doc.locator('[data-testid="declaration-state"]')).toContainText(/conforme/i);
    await expect(doc.getByRole('link', { name: 'voir la mesure EcoIndex' })).toHaveAttribute(
      'href',
      /^https:\/\/www\.ecoindex\.fr\//,
    );
  });

  test('les deux pages sont indexables, avec un titre propre et un retour à l’accueil', async ({
    page,
  }) => {
    const titres = new Set<string>();
    for (const chemin of ['/accessibilite/', '/ecoconception/']) {
      await page.goto(chemin);
      titres.add(await page.title());
      await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
      await expect(page.locator('header a[href="/"]').first()).toBeVisible();
      await expect(page.locator('header a[href^="mailto:"]')).toBeVisible();
    }
    expect(titres.size).toBe(2);
  });

  // Débloqué par T039 (revue manuelle de la spec 002, T044) : à activer une fois les états réels saisis.
  test.fixme('ne contient aucune formule provisoire', async ({ page }) => {
    await page.goto('/accessibilite/');
    const texte = await page.locator('[data-testid="declaration"]').innerText();
    expect(texte).not.toMatch(/en cours|à effectuer/i);
  });
});
