import { expect, test } from '@playwright/test';

test.describe('Vie privée et JavaScript (FR-012, SC-007)', () => {
  test('ne dépose aucun cookie et n’appelle aucun domaine tiers', async ({
    page,
    context,
    baseURL,
  }) => {
    const origin = new URL(baseURL ?? 'http://127.0.0.1').origin;
    const external: string[] = [];
    page.on('request', (request) => {
      const url = request.url();
      if (!url.startsWith(origin) && !url.startsWith('data:')) external.push(url);
    });
    await page.goto('/', { waitUntil: 'networkidle' });
    expect(external).toEqual([]);
    expect(await context.cookies()).toEqual([]);
    expect(await page.evaluate(() => document.cookie)).toBe('');
  });

  test('ne charge aucun JavaScript pour le contenu éditorial', async ({ page }) => {
    const scripts: string[] = [];
    page.on('request', (request) => {
      if (request.resourceType() === 'script') scripts.push(request.url());
    });
    await page.goto('/', { waitUntil: 'networkidle' });
    expect(scripts).toEqual([]);
    expect(await page.locator('script:not([type="application/ld+json"])').count()).toBe(0);
  });

  test('n’affiche aucun bandeau de consentement', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(
      page.getByText(/accepter (tous )?les cookies|gérer (mes )?cookies|consentement/i),
    ).toHaveCount(0);
  });

  test('le thème ne dépend d’aucun script ni stockage', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');
    expect(await page.locator('html').getAttribute('data-theme')).toBeNull();
    expect(await page.evaluate(() => localStorage.length)).toBe(0);
    const background = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(background).toBe('rgb(11, 13, 20)');
  });
});
