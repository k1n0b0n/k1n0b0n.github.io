import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

test.describe('Accessibilité et préférences (US4)', () => {
  for (const scheme of ['light', 'dark'] as const) {
    test(`aucune violation axe en thème ${scheme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto('/');
      const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
      expect(results.violations.map((violation) => violation.id)).toEqual([]);
    });
  }

  test('la navigation au clavier est complète, ordonnée et visible', async ({ page }) => {
    await page.goto('/');
    const expected = await page.locator('a[href]').count();
    const order: string[] = [];
    const tops: number[] = [];
    for (let index = 0; index < expected; index += 1) {
      await page.keyboard.press('Tab');
      const info = await page.evaluate(() => {
        const element = document.activeElement as HTMLElement | null;
        if (!element || element === document.body) return null;
        const style = getComputedStyle(element);
        const rect = element.getBoundingClientRect();
        return {
          href: element.getAttribute('href') ?? '',
          outlineWidth: parseFloat(style.outlineWidth),
          outlineStyle: style.outlineStyle,
          top: rect.top + window.scrollY,
        };
      });
      expect(info, `élément focalisé n°${index + 1}`).not.toBeNull();
      expect(info!.outlineStyle).not.toBe('none');
      expect(info!.outlineWidth).toBeGreaterThanOrEqual(2);
      order.push(info!.href);
      tops.push(info!.top);
    }
    expect(order[0]).toBe('#contenu');
    expect([...tops].sort((a, b) => a - b)).toEqual(tops);
  });

  test('le thème sombre s’applique avec prefers-color-scheme', async ({ page }) => {
    await page.goto('/');
    const lightBackground = await page.evaluate(
      () => getComputedStyle(document.body).backgroundColor,
    );
    await page.emulateMedia({ colorScheme: 'dark' });
    const darkBackground = await page.evaluate(
      () => getComputedStyle(document.body).backgroundColor,
    );
    expect(darkBackground).not.toBe(lightBackground);
    const [r = 255, g = 255, b = 255] = darkBackground.match(/\d+/g)?.map(Number) ?? [];
    expect((r + g + b) / 3).toBeLessThan(80);
  });

  test('désactive les animations avec prefers-reduced-motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const result = await page.evaluate(() => {
      const button = document.querySelector('a[href^="mailto:"]') as HTMLElement;
      return {
        scroll: getComputedStyle(document.documentElement).scrollBehavior,
        transition: getComputedStyle(button).transitionDuration,
      };
    });
    expect(result.scroll).toBe('auto');
    expect(result.transition.split(',').every((value) => parseFloat(value) === 0)).toBe(true);
  });

  test('chaque section a un titre et la page un seul h1', async ({ page }) => {
    await page.goto('/');
    expect(await page.locator('h1').count()).toBe(1);
    expect(await page.locator('main').count()).toBe(1);
    expect(await page.locator('header').count()).toBeGreaterThanOrEqual(1);
    expect(await page.locator('footer').count()).toBe(1);
  });
});
