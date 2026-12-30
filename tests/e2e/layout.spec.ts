import { expect, test } from '@playwright/test';

const EMAIL = 'test@example.invalid';

test.describe('En-tête fixe (US2)', () => {
  test('garde le bouton de contact visible à 0, 50 et 100 % de défilement', async ({ page }) => {
    await page.goto('/');
    const contact = page.locator(`header a[href^="mailto:${EMAIL}"]`);
    for (const part of [0, 0.5, 1]) {
      await page.evaluate((ratio) => {
        window.scrollTo(0, (document.body.scrollHeight - window.innerHeight) * ratio);
      }, part);
      await expect(contact).toBeInViewport({ ratio: 1 });
    }
  });

  test('place une section ancrée sous l’en-tête', async ({ page }) => {
    await page.goto('/#parcours');
    await page.waitForFunction(() => window.scrollY > 0);
    const gap = await page.evaluate(() => {
      const header = document.querySelector('header') as HTMLElement;
      const target = document.getElementById('parcours') as HTMLElement;
      return target.getBoundingClientRect().top - header.getBoundingClientRect().bottom;
    });
    expect(gap).toBeGreaterThanOrEqual(-1);
  });

  test('place le lien d’évitement en premier, sous le même repère', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Aller au contenu' })).toBeFocused();
  });

  test('propose un lien Contact dans la navigation de l’en-tête', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(page.locator('header nav a[href="#contact"]')).toBeVisible();
  });

  test('masque la navigation par ancres sous 64 rem et l’affiche au-dessus', async ({ page }) => {
    const nav = page.getByRole('navigation', { name: 'Sections' });
    await page.setViewportSize({ width: 1023, height: 800 });
    await page.goto('/');
    await expect(nav).toBeHidden();
    await page.setViewportSize({ width: 1024, height: 800 });
    await expect(nav).toBeVisible();
  });

  for (const width of [768, 820, 1024, 1152, 1440]) {
    for (const espacement of [false, true]) {
      test(`aucun libellé de l’en-tête n’est coupé à ${width} px${espacement ? ', espacement du texte modifié' : ''}`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.goto('/');
        if (espacement) {
          await page.addStyleTag({
            content:
              '*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}',
          });
        }
        const coupes = await page.locator('header a').evaluateAll((liens) =>
          liens
            .filter((lien) => lien.getClientRects().length > 0)
            .filter((lien) => {
              const texte = document.createRange();
              texte.selectNodeContents(lien.lastChild ?? lien);
              const lignes = [...texte.getClientRects()].filter((boite) => boite.width > 1);
              return new Set(lignes.map((boite) => Math.round(boite.top))).size > 1;
            })
            .map((lien) => lien.textContent?.trim()),
        );
        expect(coupes).toEqual([]);
      });
    }
  }

  for (const width of [320, 768, 1280, 1920]) {
    test(`ne déborde pas horizontalement à ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/');
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
});
