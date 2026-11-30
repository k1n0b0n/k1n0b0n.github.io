import { expect, test } from '@playwright/test';

const SITE = 'https://example.invalid';

test.describe('SEO et partage (FR-011, FR-016)', () => {
  test('publie titre, description et URL canonique sur le domaine du site', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Maxime/);
    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect(description?.length ?? 0).toBeGreaterThanOrEqual(120);
    expect(description?.length ?? 0).toBeLessThanOrEqual(160);
    const titre = await page.title();
    expect(titre.length).toBeGreaterThan(0);
    expect(titre.length).toBeLessThanOrEqual(70);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${SITE}/`);
  });

  test('publie Open Graph et Twitter Cards', async ({ page }) => {
    await page.goto('/');
    const meta = async (selector: string) => page.locator(selector).getAttribute('content');
    expect(await meta('meta[property="og:title"]')).toMatch(/Maxime/);
    expect(await meta('meta[property="og:description"]')).toBeTruthy();
    expect(await meta('meta[property="og:type"]')).toBe('website');
    expect(await meta('meta[property="og:url"]')).toBe(`${SITE}/`);
    expect(await meta('meta[property="og:image"]')).toBe(`${SITE}/og-image.png`);
    expect(await meta('meta[property="og:locale"]')).toBe('fr_FR');
    expect(await meta('meta[name="twitter:card"]')).toBe('summary_large_image');
    expect(await meta('meta[name="twitter:title"]')).toMatch(/Maxime/);
    expect(await meta('meta[property="og:site_name"]')).toBe('Maxime S.');
    expect(await meta('meta[property="og:image:alt"]')).toContain('Maxime S.');
    expect(await meta('meta[name="twitter:image:alt"]')).toContain('Maxime S.');
    expect(await meta('meta[name="color-scheme"]')).toBe('light dark');
    await expect(page.locator('meta[name="theme-color"]')).toHaveCount(2);
  });

  test('publie les données structurées Person et WebSite', async ({ page }) => {
    await page.goto('/');
    const raw = await page.locator('script[type="application/ld+json"]').first().textContent();
    const data = JSON.parse(raw ?? '{}') as { '@graph': Array<Record<string, unknown>> };
    const types = data['@graph'].map((node) => node['@type']);
    expect(types).toEqual(expect.arrayContaining(['Person', 'WebSite']));
    const person = data['@graph'].find((node) => node['@type'] === 'Person');
    expect(person?.['name']).toBe('Maxime S.');
    expect(person?.['url']).toBe(`${SITE}/`);
  });

  test('publie ProfilePage, compétences et profils dans les données structurées', async ({
    page,
  }) => {
    await page.goto('/');
    const raw = await page.locator('script[type="application/ld+json"]').first().textContent();
    const graph = (JSON.parse(raw ?? '{}') as { '@graph': Array<Record<string, unknown>> })[
      '@graph'
    ];
    expect(graph.map((node) => node['@type'])).toContain('ProfilePage');
    const person = graph.find((node) => node['@type'] === 'Person');
    expect((person?.['knowsAbout'] as string[]).length).toBeGreaterThanOrEqual(3);
    expect(person?.['sameAs']).toContain('https://www.linkedin.com/in/maximesn/');
  });

  test('sert l’icône du site sans requête en échec', async ({ page }) => {
    const failures: string[] = [];
    page.on('response', (response) => {
      if (response.status() >= 400) failures.push(response.url());
    });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', '/favicon.svg');
    expect(failures).toEqual([]);
  });

  test('publie llms.txt et des règles pour les robots d’assistants', async ({ request }) => {
    const llms = await request.get('/llms.txt');
    expect(llms.ok()).toBe(true);
    expect(await llms.text()).toContain('# Maxime S.');
    const robots = await (await request.get('/robots.txt')).text();
    for (const bot of [
      'GPTBot',
      'OAI-SearchBot',
      'ClaudeBot',
      'PerplexityBot',
      'Google-Extended',
    ]) {
      expect(robots).toContain(`User-agent: ${bot}\nAllow: /`);
      expect(robots).toContain(`User-agent: ${bot}\nAllow: /\nDisallow: /motif/`);
    }
    expect(robots).toContain('User-agent: *\nAllow: /\nDisallow: /motif/');
  });

  test('les variantes du pavage ne figurent pas dans le plan du site', async ({ request }) => {
    expect(await (await request.get('/sitemap-0.xml')).text()).not.toContain('/motif/');
  });

  test('le plan du site indique une date de dernière modification', async ({ request }) => {
    expect(await (await request.get('/sitemap-0.xml')).text()).toContain('<lastmod>');
  });

  test('la page d’erreur n’est pas indexée et n’a pas d’adresse canonique', async ({ page }) => {
    await page.goto('/cette-page-n-existe-pas/');
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  });

  test('le plan du site et robots.txt pointent vers le domaine du site', async ({ request }) => {
    const index = await request.get('/sitemap-index.xml');
    expect(index.ok()).toBe(true);
    expect(await index.text()).toContain(`${SITE}/sitemap-0.xml`);
    const sitemap = await (await request.get('/sitemap-0.xml')).text();
    expect(sitemap).toContain(`<loc>${SITE}/</loc>`);
    expect(sitemap).not.toContain('/404');
    expect(sitemap).toContain(`<loc>${SITE}/accessibilite/</loc>`);
    expect(sitemap).toContain(`<loc>${SITE}/ecoconception/</loc>`);
    const robots = await (await request.get('/robots.txt')).text();
    expect(robots).toContain(`Sitemap: ${SITE}/sitemap-index.xml`);
    expect(robots).toMatch(/User-agent: \*/);
  });
});
