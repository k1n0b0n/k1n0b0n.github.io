import { expect, test } from '@playwright/test';

test.describe('Expertise et parcours (US3)', () => {
  test('présente les domaines d’expertise avec leurs compétences', async ({ page }) => {
    await page.goto('/');
    const section = page.locator('#expertise');
    await expect(section.getByRole('heading', { level: 2 })).toBeVisible();
    const domaines = section.locator('[data-testid="expertise-domain"]');
    expect(await domaines.count()).toBeGreaterThanOrEqual(5);
    for (const nom of ['Backend', 'Frontend', 'Architecture', 'IA', 'Qualité']) {
      await expect(section).toContainText(nom);
    }
    for (const domaine of await domaines.all()) {
      expect(await domaine.locator('li').count()).toBeGreaterThan(0);
    }
  });

  test('liste des expériences triées de la plus récente à la plus ancienne', async ({ page }) => {
    await page.goto('/');
    const experiences = page.locator('#parcours [data-testid="experience"]');
    expect(await experiences.count()).toBeGreaterThanOrEqual(5);
    const starts = await experiences
      .locator('time[data-start]')
      .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-start') ?? ''));
    expect([...starts].sort().reverse()).toEqual(starts);
    for (const experience of await experiences.all()) {
      await expect(experience.locator('h3')).not.toBeEmpty();
      await expect(experience.locator('[data-testid="experience-organization"]')).not.toBeEmpty();
      await expect(experience.locator('time').first()).not.toBeEmpty();
      await expect(experience.locator('[data-testid="experience-summary"]')).not.toBeEmpty();
    }
  });

  test('présente la formation et les contributions open source', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#formation')).toContainText('ingénieur');
    const contributions = page.locator('#open-source [data-testid="open-source-item"]');
    expect(await contributions.count()).toBeGreaterThanOrEqual(6);
  });

  test('tous les liens externes sont en https et ne révèlent pas l’identité', async ({ page }) => {
    await page.goto('/');
    const hrefs = await page
      .locator('a[href^="http"]')
      .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href') ?? ''));
    expect(hrefs.length).toBeGreaterThan(0);
    for (const href of hrefs) {
      expect(href.startsWith('https://')).toBe(true);
      expect(href.toLowerCase()).not.toContain('linkedin.com');
    }
  });
});
