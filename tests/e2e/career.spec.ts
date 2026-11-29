import { existsSync, readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

test.describe('Expertise et parcours (US3)', () => {
  test('présente les domaines d’expertise avec leurs compétences', async ({ page }) => {
    await page.goto('/');
    const section = page.locator('#expertise');
    await expect(section.getByRole('heading', { level: 2 })).toBeVisible();
    const domaines = section.locator('[data-testid="expertise-domain"]');
    expect(await domaines.count()).toBeGreaterThan(0);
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

  test('illustre les projets publics par une capture décrite', async ({ page }) => {
    await page.goto('/');
    const images = page.locator('#projets img');
    await expect(images).toHaveCount(2);
    for (const image of await images.all()) {
      await expect(image).toHaveAttribute('loading', 'lazy');
      await expect(image).toHaveAttribute('width', /\d+/);
      await expect(image).toHaveAttribute('height', /\d+/);
      expect(((await image.getAttribute('alt')) ?? '').length).toBeGreaterThan(20);
    }
  });

  test('ordonne les sections comme le contrat', async ({ page }) => {
    await page.goto('/');
    const ids = await page
      .locator('main section[id]')
      .evaluateAll((nodes) => nodes.map((node) => node.id));
    expect(ids).toEqual([
      'accueil',
      'services',
      'realisations',
      'expertise',
      'methode',
      'parcours',
      'projets',
      'contact',
      'coordonnees',
    ]);
  });

  test('tous les liens externes sont en https et le profil LinkedIn est présent', async ({
    page,
  }) => {
    await page.goto('/');
    const hrefs = await page
      .locator('a[href^="http"]')
      .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href') ?? ''));
    expect(hrefs.length).toBeGreaterThan(0);
    for (const href of hrefs) {
      expect(href.startsWith('https://')).toBe(true);
    }
    expect(hrefs).toContain('https://www.linkedin.com/in/maximesn/');
  });

  test('nomme chaque client et date chaque réalisation', async ({ page }) => {
    await page.goto('/');
    const items = page.locator('#realisations [data-testid="achievement"]');
    expect(await items.count()).toBeGreaterThanOrEqual(3);
    for (const item of await items.all()) {
      await expect(item.locator('[data-testid="achievement-client"]')).not.toBeEmpty();
      await expect(item.locator('time').first()).toHaveAttribute('datetime', /^\d{4}-\d{2}$/);
      await expect(item.locator('[data-testid="achievement-need"]')).not.toBeEmpty();
      await expect(item.locator('[data-testid="achievement-action"]')).not.toBeEmpty();
      await expect(item.locator('[data-motif]')).toHaveAttribute('aria-hidden', 'true');
    }
  });

  test('ne nomme aucun client sous confidentialité (liste locale facultative)', async ({
    page,
  }) => {
    await page.goto('/');
    const text = (await page.locator('#realisations').innerText()).toLowerCase();
    const file = '.client-denylist';
    const names = existsSync(file)
      ? readFileSync(file, 'utf8')
          .split('\n')
          .map((line) => line.trim().toLowerCase())
          .filter(Boolean)
      : [];
    for (const name of names) {
      expect(text).not.toContain(name);
    }
  });

  test('donne à chaque projet et contribution sa propre phrase de valeur', async ({ page }) => {
    await page.goto('/');
    const phrases = await page.locator('#projets [data-testid="project-value"]').allInnerTexts();
    expect(phrases).toHaveLength(4);
    expect(new Set(phrases).size).toBe(phrases.length);
  });
});
