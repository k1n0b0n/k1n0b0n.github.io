import { expect, test } from '@playwright/test';

const SITE = 'https://example.invalid';

test.describe('SEO et partage (FR-011, FR-016)', () => {
  test('publie titre, description et URL canonique sur le domaine du site', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/K1n0b0n/);
    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect(description?.length ?? 0).toBeGreaterThan(30);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${SITE}/`);
  });

  test('publie Open Graph et Twitter Cards', async ({ page }) => {
    await page.goto('/');
    const meta = async (selector: string) => page.locator(selector).getAttribute('content');
    expect(await meta('meta[property="og:title"]')).toMatch(/K1n0b0n/);
    expect(await meta('meta[property="og:description"]')).toBeTruthy();
    expect(await meta('meta[property="og:type"]')).toBe('website');
    expect(await meta('meta[property="og:url"]')).toBe(`${SITE}/`);
    expect(await meta('meta[property="og:image"]')).toBe(`${SITE}/og-image.png`);
    expect(await meta('meta[property="og:locale"]')).toBe('fr_FR');
    expect(await meta('meta[name="twitter:card"]')).toBe('summary_large_image');
    expect(await meta('meta[name="twitter:title"]')).toMatch(/K1n0b0n/);
  });

  test('publie les données structurées Person et WebSite', async ({ page }) => {
    await page.goto('/');
    const raw = await page.locator('script[type="application/ld+json"]').first().textContent();
    const data = JSON.parse(raw ?? '{}') as { '@graph': Array<Record<string, unknown>> };
    const types = data['@graph'].map((node) => node['@type']);
    expect(types).toEqual(expect.arrayContaining(['Person', 'WebSite']));
    const person = data['@graph'].find((node) => node['@type'] === 'Person');
    expect(person?.['name']).toBe('K1n0b0n');
    expect(person?.['url']).toBe(`${SITE}/`);
  });

  test('la page d’erreur n’est pas indexée', async ({ page }) => {
    await page.goto('/cette-page-n-existe-pas/');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  });

  test('le plan du site et robots.txt pointent vers le domaine du site', async ({ request }) => {
    const index = await request.get('/sitemap-index.xml');
    expect(index.ok()).toBe(true);
    expect(await index.text()).toContain(`${SITE}/sitemap-0.xml`);
    const sitemap = await (await request.get('/sitemap-0.xml')).text();
    expect(sitemap).toContain(`<loc>${SITE}/</loc>`);
    expect(sitemap).not.toContain('/404');
    const robots = await (await request.get('/robots.txt')).text();
    expect(robots).toContain(`Sitemap: ${SITE}/sitemap-index.xml`);
    expect(robots).toMatch(/User-agent: \*/);
  });
});
