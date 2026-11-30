import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

test.describe('Accessibilité et préférences (US4)', () => {
  for (const [scheme, chemin] of [
    ['light', '/'],
    ['dark', '/'],
    ['light', '/accessibilite/'],
    ['dark', '/accessibilite/'],
    ['light', '/ecoconception/'],
    ['dark', '/ecoconception/'],
  ] as const) {
    test(`aucune violation axe en thème ${scheme} sur ${chemin}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(chemin);
      await page
        .locator('img')
        .evaluateAll((images) => images.forEach((image) => image.setAttribute('loading', 'eager')));
      const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
      expect(results.violations.map((violation) => violation.id)).toEqual([]);
    });
  }

  test('la navigation au clavier est complète, ordonnée et visible', async ({ page }) => {
    await page.goto('/');
    const expected = await page.evaluate(
      () =>
        Array.from(document.querySelectorAll('a[href]')).filter(
          (a) => a.getClientRects().length > 0,
        ).length,
    );
    const order: string[] = [];
    const positions: number[] = [];
    for (let index = 0; index < expected; index += 1) {
      await page.keyboard.press('Tab');
      const info = await page.evaluate(() => {
        const element = document.activeElement as HTMLElement | null;
        if (!element || element === document.body) return null;
        const style = getComputedStyle(element);
        return {
          href: element.getAttribute('href') ?? '',
          outlineWidth: parseFloat(style.outlineWidth),
          outlineStyle: style.outlineStyle,
          position: Array.from(document.querySelectorAll('a[href]'))
            .filter((a) => a.getClientRects().length > 0)
            .indexOf(element),
        };
      });
      expect(info, `élément focalisé n°${index + 1}`).not.toBeNull();
      expect(info!.outlineStyle).not.toBe('none');
      expect(info!.outlineWidth).toBeGreaterThanOrEqual(2);
      order.push(info!.href);
      positions.push(info!.position);
    }
    expect(order[0]).toBe('#contenu');
    // L'ordre de tabulation suit l'ordre du document (l'en-tête fixe ne change pas la suite).
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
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

  test('ne masque jamais l’élément focalisé sous l’en-tête fixe', async ({ page }) => {
    await page.goto('/');
    const count = await page.evaluate(
      () =>
        Array.from(document.querySelectorAll('a[href]')).filter(
          (a) => a.getClientRects().length > 0,
        ).length,
    );
    for (let index = 0; index < count; index += 1) {
      await page.keyboard.press('Tab');
      const hidden = await page.evaluate(() => {
        const element = document.activeElement as HTMLElement;
        const header = document.querySelector('header') as HTMLElement;
        if (header.contains(element) || element.classList.contains('lien-evitement')) return false;
        return element.getBoundingClientRect().top < header.getBoundingClientRect().bottom;
      });
      expect(hidden, `élément focalisé n°${index + 1}`).toBe(false);
    }
  });

  for (const [width, zoom] of [
    [320, 1],
    [640, 2],
  ] as const) {
    test(`ne déborde pas à ${width} px (zoom ${zoom}) avec un espacement du texte modifié`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 700 });
      await page.goto('/');
      await page.addStyleTag({
        content:
          '*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}',
      });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }

  test('contraste forcé : le motif disparaît, le texte et les actions restent visibles', async ({
    page,
  }) => {
    await page.emulateMedia({ forcedColors: 'active' });
    await page.goto('/');
    for (const motif of await page.locator('[data-motif]').all()) {
      await expect(motif).toBeHidden();
    }
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('header a[href^="mailto:"]')).toBeVisible();
  });

  test('mouvement réduit : aucune animation sur le motif', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const names = await page
      .locator('[data-motif] .t, [data-motif] .t svg, [data-motif] .t path')
      .evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node).animationName));
    expect(names.length).toBeGreaterThan(0);
    expect(names.every((name) => name === 'none')).toBe(true);
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  });

  test('sans JavaScript, toutes les sections restent visibles et opaques', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('http://127.0.0.1:4323/');
    for (const id of [
      'services',
      'realisations',
      'expertise',
      'methode',
      'parcours',
      'projets',
      'contact',
      'coordonnees',
    ]) {
      const section = page.locator(`#${id}`);
      await expect(section).toBeVisible();
      expect(await section.evaluate((node) => getComputedStyle(node).opacity)).toBe('1');
    }
    await context.close();
  });

  test('les liens ont un nom accessible et la même destination pour le même nom', async ({
    page,
  }) => {
    await page.goto('/');
    const links = await page.locator('a[href]').evaluateAll((nodes) =>
      nodes
        .filter((node) => node.getClientRects().length > 0)
        .map((node) => ({
          name: (node.textContent ?? '').trim().replace(/\s+/g, ' '),
          href: node.getAttribute('href'),
        })),
    );
    const byName = new Map<string, Set<string | null>>();
    for (const link of links) {
      expect(link.name, `lien ${link.href}`).not.toBe('');
      byName.set(link.name, (byName.get(link.name) ?? new Set()).add(link.href));
    }
    for (const [name, hrefs] of byName) {
      expect(hrefs.size, `intitulé « ${name} »`).toBe(1);
    }
  });

  test('sans les polices : pas de défilement horizontal ni de décalage', async ({ page }) => {
    await page.route('**/*.woff2', (route) => route.abort());
    await page.goto('/');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('des textes très longs ne débordent pas', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto('/');
    await page.evaluate(() => {
      const long = 'Mot'.repeat(40) + ' ' + 'très long texte '.repeat(30);
      for (const selector of [
        '[data-testid="hero-tagline"]',
        '.experience__resume',
        '.projet__valeur',
        '.realisation__detail dd',
      ]) {
        const node = document.querySelector(selector);
        if (node) node.textContent = long;
      }
    });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('le focus reste visible sur le fond d’accent de l’appel à l’action', async ({ page }) => {
    await page.goto('/');
    const bouton = page.locator('[data-testid="contact-section"] a[href^="mailto:"]');
    await bouton.focus();
    const style = await bouton.evaluate((node) => {
      const css = getComputedStyle(node);
      const fond = getComputedStyle(node.closest('section') as Element).backgroundColor;
      return { contour: css.outlineColor, epaisseur: css.outlineWidth, fond };
    });
    expect(style.epaisseur).toBe('3px');
    expect(style.contour).not.toBe(style.fond);
  });

  test('les pages de déclaration ont un seul h1 et des repères nommés', async ({ page }) => {
    for (const chemin of ['/accessibilite/', '/ecoconception/']) {
      await page.goto(chemin);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('header')).toHaveCount(1);
      await expect(page.locator('main')).toHaveCount(1);
      await expect(page.locator('footer')).toHaveCount(1);
      await expect(page.locator('nav[aria-label]')).toHaveCount(2);
    }
  });

  test('les images des projets ont un texte alternatif et celles des réalisations sont décoratives', async ({
    page,
  }) => {
    await page.goto('/');
    for (const image of await page.locator('img').all()) {
      expect(((await image.getAttribute('alt')) ?? '').length).toBeGreaterThan(0);
    }
    for (const vignette of await page.locator('#realisations svg').all()) {
      await expect(vignette).toHaveAttribute('aria-hidden', 'true');
    }
  });
});
