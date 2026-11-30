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
    // Constitution v1.4.0, principe I : un seul script exécutable, en ligne, celui du motif (1 Ko au plus).
    const executables = page.locator('script:not([type="application/ld+json"])');
    expect(await executables.count()).toBe(1);
    await expect(executables.first()).not.toHaveAttribute('src', /.*/);
    await expect(page.locator('.motif + script')).toHaveCount(1);
    const code = (await executables.first().textContent()) ?? '';
    expect(Buffer.byteLength(code)).toBeLessThanOrEqual(1024);
    expect(code).toContain('prefers-reduced-motion');
  });

  test('le script du motif ne charge qu’au plus un fichier du site : la variante tirée', async ({
    page,
  }) => {
    const appels: string[] = [];
    page.on('request', (request) => {
      if (['fetch', 'xhr'].includes(request.resourceType())) appels.push(request.url());
    });
    await page.goto('/', { waitUntil: 'networkidle' });
    expect(appels.length).toBeLessThanOrEqual(1);
    for (const url of appels) expect(new URL(url).pathname).toMatch(/^\/motif\/[a-z][0-9]\.html$/);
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
    expect(background).toBe('rgb(10, 21, 18)');
  });
});
